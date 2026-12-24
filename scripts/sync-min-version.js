#!/usr/bin/env node
/**
 * Syncs Firestore `appConfig/settings.minVersion` with the released app version.
 *
 * Authentication priority (never stores credentials in repo or frontend code):
 *   1. `FIREBASE_SERVICE_ACCOUNT` JSON env var (recommended for GitHub Actions release step)
 *   2. Local Firebase CLI OAuth token (`~/.config/configstore/firebase-tools.json`) when `--allow-local-cli` is passed
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const PROJECT_ID = 'electrokingnew';

function readReleasedVersions() {
    const gameJs = fs.readFileSync(path.join(ROOT, 'web', 'game.js'), 'utf8');
    const webMatch = gameJs.match(/const APP_RELEASE_VERSION\s*=\s*'([^']+)'/);
    const webVersion = webMatch ? webMatch[1].trim() : null;

    const gradle = fs.readFileSync(path.join(ROOT, 'android', 'app', 'build.gradle'), 'utf8');
    const gradleMatch = gradle.match(/versionName\s+"([^"]+)"/);
    const androidVersion = gradleMatch ? gradleMatch[1].trim() : null;

    if (!webVersion) throw new Error('Could not find APP_RELEASE_VERSION in web/game.js');
    if (androidVersion && androidVersion !== webVersion) {
        throw new Error(`Version mismatch: web/game.js=${webVersion} vs android/app/build.gradle=${androidVersion}`);
    }
    return webVersion;
}

function base64url(input) {
    return Buffer.from(input)
        .toString('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');
}

async function getAccessTokenFromServiceAccount(saJsonStr) {
    const sa = JSON.parse(saJsonStr);
    if (!sa.client_email || !sa.private_key) {
        throw new Error('FIREBASE_SERVICE_ACCOUNT JSON is missing client_email or private_key');
    }
    const now = Math.floor(Date.now() / 1000);
    const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const claim = base64url(JSON.stringify({
        iss: sa.client_email,
        scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase',
        aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
        iat: now,
        exp: now + 3600
    }));
    const unsigned = `${header}.${claim}`;
    const signer = crypto.createSign('RSA-SHA256');
    signer.update(unsigned);
    signer.end();
    const sig = signer.sign(sa.private_key)
        .toString('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');

    const res = await fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
            assertion: `${unsigned}.${sig}`
        })
    });
    const json = await res.json();
    if (!res.ok || !json.access_token) {
        throw new Error(`OAuth token exchange failed: ${JSON.stringify(json)}`);
    }
    return json.access_token;
}

function getAccessTokenFromLocalFirebaseCli() {
    const home = process.env.USERPROFILE || process.env.HOME;
    if (!home) throw new Error('HOME / USERPROFILE not set');
    const cfgPath = path.join(home, '.config', 'configstore', 'firebase-tools.json');
    if (!fs.existsSync(cfgPath)) throw new Error('firebase-tools.json not found. Run `firebase login` first.');
    const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    const token = cfg && cfg.tokens && cfg.tokens.access_token;
    const expiresAt = cfg && cfg.tokens && Number(cfg.tokens.expires_at || 0);
    if (!token) throw new Error('No Firebase CLI access token found. Run `firebase login`.');
    if (expiresAt && Date.now() > expiresAt - 30000) {
        throw new Error('Firebase CLI access token is expired; run `firebase projects:list` first to refresh it.');
    }
    return token;
}

async function patchFirestoreMinVersion(accessToken, version, sourceLabel, platform = 'web') {
    const docUrl = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/appConfig/settings`;
    const curRes = await fetch(`${docUrl}?t=${Date.now()}`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
        cache: 'no-store'
    }).catch(() => null);
    const curJson = curRes && curRes.ok ? await curRes.json().catch(() => null) : null;
    const prevFields = (curJson && curJson.fields) ? curJson.fields : {};

    const nextFields = {
        updatedAt: { timestampValue: new Date().toISOString() },
        releaseSource: { stringValue: sourceLabel }
    };
    const safeMinVer = (prevFields.minVersion && prevFields.minVersion.stringValue) || version;
    const safeMinAndroid = (prevFields.minAndroidVersion && prevFields.minAndroidVersion.stringValue) || safeMinVer;
    const safeMinWeb = (prevFields.minWebVersion && prevFields.minWebVersion.stringValue) || version;

    if (platform === 'web') {
        nextFields.minWebVersion = { stringValue: version };
        nextFields.minAndroidVersion = { stringValue: safeMinAndroid };
        nextFields.minVersion = { stringValue: safeMinVer };
    } else if (platform === 'android') {
        nextFields.minAndroidVersion = { stringValue: version };
        nextFields.minVersion = { stringValue: version };
        nextFields.minWebVersion = { stringValue: safeMinWeb };
    } else {
        nextFields.minWebVersion = { stringValue: version };
        nextFields.minAndroidVersion = { stringValue: version };
        nextFields.minVersion = { stringValue: version };
    }
    if (prevFields.androidUpdateUrl) nextFields.androidUpdateUrl = prevFields.androidUpdateUrl;
    if (prevFields.playStoreUrl) nextFields.playStoreUrl = prevFields.playStoreUrl;

    // Full document PATCH without updateMask removes legacy malformed keys such as "minVersion "
    const patchRes = await fetch(docUrl, {
        method: 'PATCH',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ fields: nextFields })
    });
    const patchJson = await patchRes.json();
    if (!patchRes.ok) {
        throw new Error(`Firestore PATCH failed (${patchRes.status}): ${JSON.stringify(patchJson)}`);
    }
    // Verify canonical readback
    const verifyRes = await fetch(`${docUrl}?t=${Date.now()}`, { cache: 'no-store' });
    const verifyJson = await verifyRes.json();
    const expectedKey = platform === 'android' ? 'minAndroidVersion' : 'minWebVersion';
    const readBack = verifyJson && verifyJson.fields && verifyJson.fields[expectedKey] && verifyJson.fields[expectedKey].stringValue;
    if (readBack !== version) {
        throw new Error(`Verification mismatch: expected ${expectedKey}=${version}, got ${readBack}`);
    }
    return verifyJson;
}

async function main() {
    const args = process.argv.slice(2);
    const dryRun = args.includes('--dry-run');
    const allowLocalCli = args.includes('--allow-local-cli');
    const platArgIdx = args.indexOf('--platform');
    const platform = (platArgIdx !== -1 && args[platArgIdx + 1])
        ? String(args[platArgIdx + 1]).trim().toLowerCase()
        : 'web';
    const verArgIdx = args.indexOf('--version');
    const targetVersion = (verArgIdx !== -1 && args[verArgIdx + 1])
        ? String(args[verArgIdx + 1]).trim()
        : readReleasedVersions();

    if (!['web', 'android', 'all'].includes(platform)) {
        throw new Error(`Invalid --platform "${platform}" (expected web, android, or all)`);
    }
    if (!/^\d+\.\d+\.\d+$/.test(targetVersion)) {
        throw new Error(`Invalid semantic target version: "${targetVersion}"`);
    }

    if (dryRun) {
        console.log(`[dry-run] Would sync Firestore appConfig/settings (${platform}) = "${targetVersion}" for project "${PROJECT_ID}"`);
        return;
    }

    let accessToken = null;
    let sourceLabel = 'github-actions-release';
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
        accessToken = await getAccessTokenFromServiceAccount(process.env.FIREBASE_SERVICE_ACCOUNT);
    } else if (allowLocalCli) {
        accessToken = getAccessTokenFromLocalFirebaseCli();
        sourceLabel = 'local-owner-release-cli';
    } else {
        console.log('Skipping Firestore minVersion sync: FIREBASE_SERVICE_ACCOUNT secret not configured and --allow-local-cli not passed.');
        return;
    }

    await patchFirestoreMinVersion(accessToken, targetVersion, sourceLabel, platform);
    console.log(`✅ Firestore appConfig/settings (${platform}) verified at "${targetVersion}" (${sourceLabel})`);
}

if (require.main === module) {
    main().catch(err => {
        console.error('❌ Release minVersion sync failed:', err.message);
        process.exit(1);
    });
}

module.exports = { readReleasedVersions, patchFirestoreMinVersion };
