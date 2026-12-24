/**
 * ELECTRO KING CHESS - FIREBASE CENTRAL BACKEND SERVICE
 * 
 * Production-ready Firebase integration:
 * - Firebase Authentication (Email/Password, Genuine Email Verification, Real Phone SMS OTP via Recaptcha, Google Sign-In with Popup + Redirect fallback, Password Reset, Credential Linking)
 * - Cloud Firestore (Player Profiles, Points, Daily Puzzle Progress, Puzzle Streaks, Game Stats, Preferences, Usernames Uniqueness, Contact Support)
 * - Firebase Analytics (Player Engagement, Puzzle Completion, Feature Usage)
 */

const FIREBASE_CONFIG = {
    apiKey: "AIzaSyCWSd9ZlnxcLsgJcLchND9m_7r5lZTD5ek",
    authDomain: "electrokingnew.firebaseapp.com",
    projectId: "electrokingnew",
    storageBucket: "electrokingnew.firebasestorage.app",
    messagingSenderId: "438419947496",
    appId: "1:438419947496:web:6af93080b2e124c8502e5d",
    measurementId: "G-MSDMP5LWGN"
};

let fbApp = null;
let fbAuth = null;
let fbDb = null;
let fbAnalytics = null;
let isFirebaseReady = false;
let fbAuthStateCallback = null;
let fbAuthUnsubscribe = null;
let fbAuthResolved = false;
let fbLastResolvedAuthUser = undefined;
let fbAuthInitResolvers = [];

function isFirebaseAuthResolved() {
    return fbAuthResolved;
}

function waitForFirebaseAuthReady(timeoutMs = 3500) {
    if (fbAuthResolved) {
        return Promise.resolve(fbLastResolvedAuthUser !== undefined ? fbLastResolvedAuthUser : (fbAuth ? fbAuth.currentUser : null));
    }
    if (!isFirebaseReady || !fbAuth) {
        return Promise.resolve(null);
    }
    return new Promise((resolve) => {
        let settled = false;
        const finish = (u) => {
            if (settled) return;
            settled = true;
            resolve(u || null);
        };
        fbAuthInitResolvers.push(finish);
        setTimeout(() => {
            fbAuthInitResolvers = fbAuthInitResolvers.filter(fn => fn !== finish);
            finish(fbAuth ? fbAuth.currentUser : null);
        }, Math.max(200, Number(timeoutMs) || 3500));
    });
}

/**
 * Immutable Firebase Auth UID -> Official Identity Badge Allowlist
 * Never relies on displayName, userId, email strings in DOM, localStorage, or user-editable fields.
 */
const OWNER_BADGE_INFO = Object.freeze({
    tier: 'owner',
    shortLabel: 'OWNER',
    symbol: '✓',
    title: 'Official Owner — Noct Website Studios',
    ariaLabel: 'Official Owner Account'
});

const VERIFIED_BADGE_INFO = Object.freeze({
    tier: 'verified',
    shortLabel: 'VERIFIED',
    symbol: '✓',
    title: 'Officially Verified Electro King Account',
    ariaLabel: 'Officially Verified Account'
});

const TRUSTED_OWNER_UIDS = new Set(['neWJG4bt6BfNKb6mvuseml222yJ2']);
const TRUSTED_VERIFIED_UIDS = new Set([
    '6zDnH5L9xNQgEXE519Fe2IHTWwl1', // Verified Account #1 (@crazyvoss5)
    'Rc0iJm38czT7esNGacnFM0soqOC3'  // Verified Account #2 (MAVORA)
]);

const TRUSTED_IDENTITY_BADGES = Object.freeze({
    'neWJG4bt6BfNKb6mvuseml222yJ2': OWNER_BADGE_INFO,
    '6zDnH5L9xNQgEXE519Fe2IHTWwl1': VERIFIED_BADGE_INFO,
    'Rc0iJm38czT7esNGacnFM0soqOC3': VERIFIED_BADGE_INFO
});

function getVerifiedBadgeInfo() {
    return VERIFIED_BADGE_INFO;
}

/**
 * Resolve ONLY server-authorized OWNER or VERIFIED identity badges by Firebase UID.
 * Ordinary Firebase / Google Sign-In email verification MUST NEVER grant a profile/leaderboard VERIFIED badge.
 */
function getTrustedBadgeForUid(uid, _emailVerifiedFlag = false) {
    if (typeof uid !== 'string' || !uid) return null;
    const cleanUid = uid.trim();
    if (TRUSTED_OWNER_UIDS.has(cleanUid)) {
        return OWNER_BADGE_INFO;
    }
    if (TRUSTED_VERIFIED_UIDS.has(cleanUid)) {
        return VERIFIED_BADGE_INFO;
    }
    return null;
}

async function fbLoadVerifiedBadgesConfig() {
    if (!isFirebaseReady || !fbDb) return null;
    try {
        const ref = fbDb.collection('appConfig').doc('verifiedBadges');
        let doc;
        try {
            doc = await ref.get({ source: 'server' });
        } catch (netErr) {
            doc = await ref.get();
        }
        if (doc && doc.exists) {
            const d = doc.data() || {};
            if (Array.isArray(d.ownerUids) && d.ownerUids.length > 0) {
                TRUSTED_OWNER_UIDS.clear();
                d.ownerUids.forEach(u => { if (typeof u === 'string' && u.trim()) TRUSTED_OWNER_UIDS.add(u.trim()); });
            }
            if (Array.isArray(d.verifiedUids) && d.verifiedUids.length > 0) {
                TRUSTED_VERIFIED_UIDS.clear();
                d.verifiedUids.forEach(u => {
                    const clean = typeof u === 'string' ? u.trim() : '';
                    if (clean && !TRUSTED_OWNER_UIDS.has(clean)) TRUSTED_VERIFIED_UIDS.add(clean);
                });
            }
            return {
                ownerUids: Array.from(TRUSTED_OWNER_UIDS),
                verifiedUids: Array.from(TRUSTED_VERIFIED_UIDS)
            };
        }
    } catch (e) {}
    return null;
}

if (typeof window !== 'undefined') {
    window.getTrustedBadgeForUid = getTrustedBadgeForUid;
    window.fbLoadVerifiedBadgesConfig = fbLoadVerifiedBadgesConfig;
}

if (typeof window !== 'undefined') {
    try {
        Object.defineProperty(window, 'TRUSTED_IDENTITY_BADGES', {
            value: TRUSTED_IDENTITY_BADGES,
            writable: false,
            configurable: false
        });
        Object.defineProperty(window, 'getTrustedBadgeForUid', {
            value: getTrustedBadgeForUid,
            writable: false,
            configurable: false
        });
    } catch (e) {}
}

/**
 * Maps Firebase technical error codes to clear, user-friendly diagnostics
 * while always logging the full technical details to the browser console.
 */
function formatFirebaseAuthError(err) {
    if (!err) return 'Unknown authentication error.';
    console.error('[Firebase Auth Error]', err.code || 'no-code', err.message || err);
    const code = err.code || '';
    switch (code) {
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
            return 'Incorrect email or password. Please check your credentials and try again.';
        case 'auth/user-not-found':
            return 'Account not found. Please check your email/User ID or create a new account.';
        case 'auth/email-already-in-use':
            return 'This email address is already registered. Please use Switch Device / Login.';
        case 'auth/invalid-email':
            return 'Please enter a valid email address.';
        case 'auth/weak-password':
            return 'Password is too weak. Please use at least 6 characters.';
        case 'auth/too-many-requests':
            return 'Too many attempts. Please wait a few minutes and try again.';
        case 'auth/network-request-failed':
            return 'Network connection error. Please check your internet connection.';
        case 'auth/unauthorized-domain':
            return `Domain "${window.location.hostname}" is not authorized in Firebase Console → Authentication → Settings → Authorized domains.`;
        case 'auth/configuration-not-found':
            return 'Firebase Authentication provider is not configured/enabled in Firebase Console (project: electrokingnew).';
        case 'auth/operation-not-allowed':
            return 'This sign-in provider is disabled in Firebase Console → Authentication → Sign-in method.';
        case 'auth/popup-blocked':
            return 'Sign-in popup was blocked by your browser. Redirecting to Google...';
        case 'auth/popup-closed-by-user':
            return 'Google Sign-In popup was closed before completing sign-in.';
        case 'auth/credential-already-in-use':
            return 'This email or credential is already linked to another account.';
        default:
            return err.message || 'Authentication failed. Please try again.';
    }
}

// Initialize Firebase with safety checks
function initFirebaseService() {
    try {
        if (typeof firebase !== 'undefined' && firebase.initializeApp) {
            if (!firebase.apps.length) {
                fbApp = firebase.initializeApp(FIREBASE_CONFIG);
            } else {
                fbApp = firebase.app();
            }
            fbAuth = firebase.auth();
            fbDb = firebase.firestore();

            if (typeof location !== 'undefined' && location.protocol && location.protocol.startsWith('http')) {
                try {
                    fbDb.enablePersistence({ synchronizeTabs: true }).catch(() => {});
                } catch (e) {}

                try {
                    if (typeof firebase.analytics === 'function') {
                        fbAnalytics = firebase.analytics();
                    }
                } catch (e) {
                    console.log('Firebase Analytics skipped in this environment.');
                }
            }

            isFirebaseReady = true;
            fbLoadVerifiedBadgesConfig().catch(() => {});
            if (fbAuth) {
                try {
                    if (typeof fbAuth.setPersistence === 'function' && firebase.auth && firebase.auth.Auth && firebase.auth.Auth.Persistence && firebase.auth.Auth.Persistence.LOCAL) {
                        fbAuth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(() => {});
                    }
                } catch (e) {}
            }
            if (fbAuth && !fbAuthUnsubscribe) {
                const syncAuthIdToken = (user) => {
                    if (user && typeof user.getIdToken === 'function') {
                        user.getIdToken().then((tok) => {
                            if (typeof window !== 'undefined') window._ekFirebaseIdToken = tok;
                        }).catch(() => {});
                    } else if (typeof window !== 'undefined') {
                        window._ekFirebaseIdToken = '';
                    }
                };
                fbAuthUnsubscribe = fbAuth.onAuthStateChanged((user) => {
                    fbAuthResolved = true;
                    fbLastResolvedAuthUser = user || null;
                    syncAuthIdToken(user);
                    while (fbAuthInitResolvers.length > 0) {
                        const res = fbAuthInitResolvers.shift();
                        try { res(fbLastResolvedAuthUser); } catch (e) {}
                    }
                    if (typeof fbAuthStateCallback === 'function') {
                        fbAuthStateCallback(user);
                    }
                });
                if (typeof fbAuth.onIdTokenChanged === 'function') {
                    fbAuth.onIdTokenChanged((user) => {
                        syncAuthIdToken(user);
                    });
                }
            }
            console.log('⚡ Electro King Firebase Service initialized (Project: ' + FIREBASE_CONFIG.projectId + ')');
        } else {
            console.warn('⚠️ Firebase SDK scripts not loaded yet.');
        }
    } catch (err) {
        console.error('⚠️ Firebase Initialization error:', err);
    }
}

/**
 * Creates clean initial cloud profile data for a newly registered account.
 * Never auto-merges local Guest stats, points, rating, or match history into a registered account.
 */
function buildNewProfileData(uid, baseInfo, _guestSnapshot = null) {
    const now = new Date();
    const joinedStr = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    return {
        uid: uid,
        userId: baseInfo.userId,
        showName: baseInfo.showName || 'Electro Player',
        email: baseInfo.email || '',
        emailVerified: !!baseInfo.emailVerified,
        phone: baseInfo.phone || '',
        phoneVerified: !!baseInfo.phoneVerified,
        joinedDate: joinedStr,
        joinedTimestamp: now.getTime(),
        avatar: '👑',
        avatarUrl: baseInfo.avatarUrl || '',
        rating: 1200,
        points: 0,
        matches: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        winRate: 0,
        rankTimestamp: now.getTime(),
        currentStreak: 0,
        bestStreak: 0,
        puzzles: 0,
        botRecords: { "1": { w: 0, l: 0, d: 0 }, "2": { w: 0, l: 0, d: 0 }, "3": { w: 0, l: 0, d: 0 }, "4": { w: 0, l: 0, d: 0 } },
        preferences: baseInfo.preferences || { theme: 'cyber', sound: true, vibration: true, coords: true, evalBar: true },
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
}

// =========================================================
// 1. FIREBASE AUTHENTICATION SERVICES
// =========================================================

/**
 * Register a new user with Email (any provider), Password, Display Name, and Unique User ID.
 */
async function fbRegisterWithEmail(email, password, displayName, userId, guestSnapshot = null) {
    if (!isFirebaseReady || !fbAuth) {
        throw new Error('Firebase Auth service is offline or initializing.');
    }

    const cleanUserId = userId.toLowerCase().trim().replace(/[^a-z0-9_]/g, '');
    if (cleanUserId.length < 3) {
        throw new Error('User ID must be at least 3 characters (letters, numbers, underscores).');
    }

    // 1. Check if unique User ID is already taken in Firestore
    if (fbDb) {
        const usernameDoc = await fbDb.collection('usernames').doc(cleanUserId).get();
        if (usernameDoc.exists) {
            throw new Error('User ID @' + cleanUserId + ' is already taken. Please choose another.');
        }
    }

    // 2. Create Email+Password account (supports Gmail, Outlook, Hotmail, Live, Yahoo, or any provider)
    if (typeof window !== 'undefined') window._fbRegistrationInProgress = true;
    try {
        const userCredential = await fbAuth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;

        // 3. Initialize Profile Document & Username Registry in Cloud Firestore immediately before async verification email
        const profileData = buildNewProfileData(user.uid, {
            userId: cleanUserId,
            showName: displayName,
            email: email,
            emailVerified: user.emailVerified
        }, guestSnapshot);

        if (fbDb) {
            await fbDb.collection('users').doc(user.uid).set(profileData);
            await fbDb.collection('usernames').doc(cleanUserId).set({
                uid: user.uid,
                email: email.toLowerCase(),
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            await fbSyncLeaderboardEntry(user.uid, profileData);
        }

        // 4. Update Firebase Auth Profile & Send Genuine Email Verification
        await user.updateProfile({ displayName: displayName }).catch(() => {});
        try {
            await user.sendEmailVerification();
            console.log('📧 Genuine verification email sent to ' + email);
        } catch (e) {
            console.warn('Email verification send warning:', e);
        }

        fbLogEvent('sign_up', { method: 'email', userId: cleanUserId });
        return { user, profileData };
    } finally {
        if (typeof window !== 'undefined') window._fbRegistrationInProgress = false;
    }
}

/**
 * Sign in with Email and Password
 */
async function fbLoginWithEmail(email, password) {
    if (!isFirebaseReady || !fbAuth) {
        throw new Error('Firebase Auth service is offline or initializing.');
    }

    const userCredential = await fbAuth.signInWithEmailAndPassword(email, password);
    const user = userCredential.user;

    // Fetch user profile from Cloud Firestore
    let profileData = null;
    if (fbDb) {
        const doc = await fbDb.collection('users').doc(user.uid).get();
        if (doc.exists) {
            profileData = doc.data();
            if (user.emailVerified && !profileData.emailVerified) {
                profileData.emailVerified = true;
                fbDb.collection('users').doc(user.uid).update({ emailVerified: true }).catch(() => {});
            }
        } else {
            const fallbackId = (user.email ? user.email.split('@')[0] : 'player').toLowerCase().replace(/[^a-z0-9_]/g, '');
            profileData = buildNewProfileData(user.uid, {
                userId: fallbackId,
                showName: user.displayName || 'Electro Player',
                email: user.email || '',
                emailVerified: user.emailVerified,
                phone: user.phoneNumber || '',
                phoneVerified: !!user.phoneNumber
            });
            await fbDb.collection('users').doc(user.uid).set(profileData, { merge: true });
        }
        if (profileData) await fbSyncLeaderboardEntry(user.uid, profileData);
    }

    fbLogEvent('login', { method: 'email' });
    return { user, profileData };
}

/**
 * Sign in with User ID via secure Firestore username -> email lookup (never exposes passwords)
 */
async function fbLoginWithUserId(userId, password) {
    if (!isFirebaseReady || !fbDb || !fbAuth) {
        throw new Error('Firebase Auth service is offline or initializing.');
    }
    const cleanUserId = userId.toLowerCase().trim().replace(/^@/, '').replace(/[^a-z0-9_]/g, '');
    if (cleanUserId.length < 3) {
        throw new Error('Please enter a valid User ID.');
    }
    const usernameDoc = await fbDb.collection('usernames').doc(cleanUserId).get();
    if (!usernameDoc.exists) {
        throw new Error('User ID @' + cleanUserId + ' was not found.');
    }
    const data = usernameDoc.data();
    if (!data || !data.email) {
        throw new Error('This User ID uses Google login. Please sign in with Google.');
    }
    return await fbLoginWithEmail(data.email, password);
}

/**
 * Send Password Reset Email via Firebase
 */
async function fbSendPasswordReset(email) {
    if (!isFirebaseReady || !fbAuth) {
        throw new Error('Firebase Auth is offline.');
    }
    await fbAuth.sendPasswordResetEmail(email);
    fbLogEvent('password_reset_requested', { email });
    return true;
}

/**
 * Resend Email Verification link to active user
 */
async function fbResendEmailVerification() {
    if (!isFirebaseReady || !fbAuth || !fbAuth.currentUser) {
        throw new Error('Please log in with your email account first.');
    }
    await fbAuth.currentUser.sendEmailVerification();
    return true;
}

/**
 * Reload current Firebase user to check if email verification link was clicked
 */
async function fbRefreshEmailVerification() {
    if (!isFirebaseReady || !fbAuth || !fbAuth.currentUser) return false;
    await fbAuth.currentUser.reload();
    const verified = !!fbAuth.currentUser.emailVerified;
    if (verified && fbDb) {
        const uid = fbAuth.currentUser.uid;
        try {
            const batch = fbDb.batch();
            batch.update(fbDb.collection('users').doc(uid), { emailVerified: true });
            batch.update(fbDb.collection('leaderboard').doc(uid), { emailVerified: true });
            await batch.commit();
        } catch (e) {
            await fbDb.collection('users').doc(uid).update({ emailVerified: true }).catch(() => {});
        }
    }
    return verified;
}

/**
 * Sign into Firebase Auth using a native Android Google ID token so Firestore sync works on Android too
 */
async function fbSignInWithGoogleIdToken(idToken, guestSnapshot = null) {
    if (!isFirebaseReady || !fbAuth || !idToken) return null;
    const cred = firebase.auth.GoogleAuthProvider.credential(idToken);
    const result = await fbAuth.signInWithCredential(cred);
    const profileData = await syncGoogleUserToFirestore(result.user, guestSnapshot);
    fbLogEvent('login', { method: 'google_android' });
    return { user: result.user, profileData };
}

/**
 * Helper to sync or create Firestore profile after Google Sign-In
 */
async function syncGoogleUserToFirestore(user, guestSnapshot = null) {
    if (!fbDb || !user) return null;
    const userRef = fbDb.collection('users').doc(user.uid);
    const doc = await userRef.get();
    if (doc.exists) {
        const existingData = doc.data();
        if (user.emailVerified && !existingData.emailVerified) {
            existingData.emailVerified = true;
            userRef.update({ emailVerified: true }).catch(() => {});
        }
        await fbSyncLeaderboardEntry(user.uid, existingData);
        return existingData;
    }
    const baseUid = (user.email ? user.email.split('@')[0] : 'player').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 18) || 'player';
    let finalUid = baseUid;
    try {
        const existingUname = await fbDb.collection('usernames').doc(finalUid).get();
        if (existingUname.exists) {
            finalUid = baseUid + '_' + user.uid.slice(0, 4).toLowerCase();
        }
    } catch (e) {}

    const profileData = buildNewProfileData(user.uid, {
        userId: finalUid,
        showName: user.displayName || 'Electro Player',
        email: user.email || '',
        emailVerified: user.emailVerified,
        phone: user.phoneNumber || '',
        phoneVerified: !!user.phoneNumber,
        avatarUrl: user.photoURL || ''
    }, guestSnapshot);

    await userRef.set(profileData, { merge: true });
    await fbDb.collection('usernames').doc(finalUid).set({
        uid: user.uid,
        email: (user.email || '').toLowerCase(),
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    await fbSyncLeaderboardEntry(user.uid, profileData);
    return profileData;
}

/**
 * Sign in with Google (Web Popup with Redirect fallback, and Android Native Bridge)
 */
async function fbSignInWithGoogle(guestSnapshot = null) {
    if (!isFirebaseReady || !fbAuth) {
        throw new Error('Firebase Auth is offline.');
    }

    // On Android WebView with AndroidBridge, use native Google Sign-In
    if (window.AndroidBridge && typeof window.AndroidBridge.signInWithGoogle === 'function') {
        window.AndroidBridge.signInWithGoogle();
        return { isAndroidNative: true };
    }

    const provider = new firebase.auth.GoogleAuthProvider();
    provider.addScope('profile');
    provider.addScope('email');
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
        const result = await fbAuth.signInWithPopup(provider);
        const user = result.user;
        const profileData = await syncGoogleUserToFirestore(user, guestSnapshot);
        fbLogEvent('login', { method: 'google' });
        return { user, profileData };
    } catch (err) {
        // Fallback to signInWithRedirect if popup is blocked or fails in restrictive browser environments
        if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/cancelled-popup-request')) {
            console.warn('Google popup blocked/cancelled, switching to signInWithRedirect...');
            await fbAuth.signInWithRedirect(provider);
            return { redirecting: true };
        }
        throw err;
    }
}

/**
 * Check for pending Google Sign-In redirect result on page load
 */
async function fbCheckGoogleRedirectResult(guestSnapshot = null) {
    if (!isFirebaseReady || !fbAuth || typeof fbAuth.getRedirectResult !== 'function') return null;
    try {
        const result = await fbAuth.getRedirectResult();
        if (result && result.user) {
            const profileData = await syncGoogleUserToFirestore(result.user, guestSnapshot);
            fbLogEvent('login', { method: 'google_redirect' });
            return { user: result.user, profileData };
        }
    } catch (err) {
        console.error('[Google Redirect Error]', err);
        throw err;
    }
    return null;
}

/**
 * Sign Out from Firebase
 */
async function fbSignOut() {
    if (isFirebaseReady && fbAuth) {
        await fbAuth.signOut();
    }
    if (window.AndroidBridge && typeof window.AndroidBridge.signOutGoogle === 'function') {
        window.AndroidBridge.signOutGoogle();
    }
    fbLogEvent('sign_out');
}

// =========================================================
// 2. CLOUD FIRESTORE DATA SYNCHRONIZATION
// =========================================================

function fbAttachAuthListener(callback) {
    fbAuthStateCallback = callback;
    if (isFirebaseReady && fbAuth) {
        if (!fbAuthUnsubscribe) {
            fbAuthUnsubscribe = fbAuth.onAuthStateChanged((user) => {
                fbAuthResolved = true;
                fbLastResolvedAuthUser = user || null;
                while (fbAuthInitResolvers.length > 0) {
                    const res = fbAuthInitResolvers.shift();
                    try { res(fbLastResolvedAuthUser); } catch (e) {}
                }
                if (typeof fbAuthStateCallback === 'function') {
                    fbAuthStateCallback(user);
                }
            });
        } else if (fbAuthResolved && typeof callback === 'function') {
            callback(fbLastResolvedAuthUser !== undefined ? fbLastResolvedAuthUser : fbAuth.currentUser);
        } else if (fbAuth.currentUser && typeof callback === 'function') {
            callback(fbAuth.currentUser);
        }
    }
}

async function fbLoadProfileFromCloud(uid) {
    if (!isFirebaseReady || !fbDb || !uid) return null;
    try {
        let doc;
        try {
            doc = await fbDb.collection('users').doc(uid).get({ source: 'server' });
        } catch (netErr) {
            doc = await fbDb.collection('users').doc(uid).get();
        }
        return doc && doc.exists ? doc.data() : null;
    } catch (e) {
        console.warn('Cloud profile load error:', e);
        return null;
    }
}

function computeLeaderboardWinRate(wins, losses, draws) {
    const w = Math.max(0, Number(wins) || 0);
    const l = Math.max(0, Number(losses) || 0);
    const d = Math.max(0, Number(draws) || 0);
    const total = w + l + d;
    if (total <= 0) return 0;
    return Math.round(Math.min(100, (w / total) * 1000)) / 10;
}

async function fbSyncLeaderboardEntry(uid, profile) {
    if (!isFirebaseReady || !fbDb || !uid || !profile) return false;
    const rawName = String(profile.showName || profile.name || '').trim();
    const rawUserId = String(profile.userId || '').trim();
    if (!rawUserId && (!rawName || rawName === 'Guest Player')) {
        return false;
    }
    const safeName = (rawName && rawName !== 'Guest Player') ? rawName : rawUserId;
    if (!safeName) return false;
    const verifiedFlag = !!(fbAuth && fbAuth.currentUser && fbAuth.currentUser.uid === uid && fbAuth.currentUser.emailVerified === true);
    try {
        const w = Math.max(0, Number(profile.wins) || 0);
        const l = Math.max(0, Number(profile.losses) || 0);
        const d = Math.max(0, Number(profile.draws) || 0);
        const rankTs = Number(profile.rankTimestamp) || Number(profile.joinedTimestamp) || Date.now();
        await fbDb.collection('leaderboard').doc(uid).set({
            uid: uid,
            userId: rawUserId,
            showName: safeName,
            avatar: profile.avatar || '👑',
            avatarUrl: profile.avatarUrl || '',
            emailVerified: verifiedFlag,
            points: Math.max(0, Number(profile.points) || 0),
            wins: w,
            losses: l,
            draws: d,
            winRate: computeLeaderboardWinRate(w, l, d),
            rankTimestamp: rankTs,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
        return true;
    } catch (e) {
        console.warn('Leaderboard sync warning:', e);
        return false;
    }
}

async function fbSaveProfile(profile) {
    if (!isFirebaseReady || !fbDb || !fbAuth || !fbAuth.currentUser || !profile) {
        return false;
    }
    if (profile.isGuest === true) {
        return false;
    }
    const rawName = String(profile.name || profile.showName || '').trim();
    if (!profile.userId && (!rawName || rawName === 'Guest Player')) {
        return false;
    }
    try {
        const uid = fbAuth.currentUser.uid;
        if (profile.firebaseUid && profile.firebaseUid !== uid) {
            console.warn('Blocked cloud profile write for mismatched UID:', profile.firebaseUid, '!=', uid);
            return false;
        }
        const playSec = Math.max(0, Number(profile.playTimeSeconds) || 0);
        const safeName = (rawName && rawName !== 'Guest Player') ? rawName : (profile.userId || 'Player');
        const verifiedFlag = !!(fbAuth.currentUser && fbAuth.currentUser.emailVerified === true);

        const userRef = fbDb.collection('users').doc(uid);
        const lbRef = fbDb.collection('leaderboard').doc(uid);
        const metaPayload = {
            uid: uid,
            userId: profile.userId || '',
            showName: safeName,
            avatar: profile.avatar || '👑',
            avatarUrl: profile.avatarUrl || '',
            emailVerified: verifiedFlag,
            playTimeSeconds: playSec,
            botRecords: profile.botRecords || {},
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        if (profile.preferences !== undefined) metaPayload.preferences = profile.preferences;
        if (profile.consent !== undefined) metaPayload.consent = profile.consent;

        const runSync = async (tx) => {
            const userSnap = await tx.get(userRef);
            const nowTs = Date.now();
            if (!userSnap.exists) {
                const initData = {
                    ...metaPayload,
                    email: fbAuth.currentUser.email || '',
                    joinedDate: profile.joinedDate || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
                    joinedTimestamp: Number(profile.joinedTimestamp) || nowTs,
                    rating: 1200,
                    points: 0,
                    matches: 0,
                    wins: 0,
                    losses: 0,
                    draws: 0,
                    winRate: 0,
                    rankTimestamp: nowTs,
                    currentStreak: 0,
                    bestStreak: 0,
                    puzzles: 0
                };
                tx.set(userRef, initData, { merge: true });
                tx.set(lbRef, {
                    uid: uid,
                    userId: initData.userId,
                    showName: safeName,
                    avatar: initData.avatar,
                    avatarUrl: initData.avatarUrl,
                    emailVerified: verifiedFlag,
                    points: 0,
                    wins: 0,
                    losses: 0,
                    draws: 0,
                    winRate: 0,
                    rankTimestamp: nowTs,
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                }, { merge: true });
                return;
            }
            const prev = userSnap.data() || {};
            const authPts = Math.max(0, Number(prev.points) || 0);
            const authWins = Math.max(0, Number(prev.wins) || 0);
            const authLosses = Math.max(0, Number(prev.losses) || 0);
            const authDraws = Math.max(0, Number(prev.draws) || 0);
            const authWinRate = computeLeaderboardWinRate(authWins, authLosses, authDraws);
            const authRankTs = Number(prev.rankTimestamp) || Number(prev.joinedTimestamp) || nowTs;

            // Only safe non-score metadata is written; scores remain protected by server rules & atomic transactions
            tx.set(userRef, metaPayload, { merge: true });
            tx.set(lbRef, {
                uid: uid,
                userId: prev.userId || profile.userId || '',
                showName: safeName,
                avatar: profile.avatar || prev.avatar || '👑',
                avatarUrl: profile.avatarUrl !== undefined ? profile.avatarUrl : (prev.avatarUrl || ''),
                emailVerified: verifiedFlag,
                points: authPts,
                wins: authWins,
                losses: authLosses,
                draws: authDraws,
                winRate: authWinRate,
                rankTimestamp: authRankTs,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true });
        };

        if (typeof fbDb.runTransaction === 'function') {
            await fbDb.runTransaction(runSync);
        } else {
            const snap = await userRef.get();
            await runSync({
                get: async () => snap,
                set: (r, data, opts) => r.set(data, opts)
            });
        }
        return true;
    } catch (e) {
        console.warn('Cloud Firestore saveProfile error (saved locally):', e);
        return false;
    }
}

function getOnlineClientSessionId() {
    try {
        if (typeof localStorage !== 'undefined') {
            let cid = localStorage.getItem('electro_online_client_id');
            if (!cid) {
                cid = 'ek_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
                localStorage.setItem('electro_online_client_id', cid);
            }
            return cid;
        }
    } catch (e) {}
    return 'ek_mem_' + (typeof FIREBASE_CONFIG !== 'undefined' ? 'session' : 'anon');
}

function generateRoomSessionId() {
    return 'sess_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
}

const ONLINE_ROOM_MAX_WAIT_AGE_MS = 30 * 60 * 1000;
const ONLINE_RECONNECT_GRACE_MS = 20 * 1000;
const ONLINE_ROOM_ACTIVE_STALE_MS = 2 * 60 * 1000;
const ONLINE_DRAW_OFFER_TTL_MS = 90 * 1000;

function isRoomExpiredOrStale(room, nowTs = Date.now()) {
    if (!room || typeof room !== 'object') return true;
    if (['closed', 'abandoned', 'draw', 'finished'].includes(room.status)) return true;
    if (room.status === 'waiting') {
        const ts = Number(room.clientTs) || Number(room.hostLastSeenTs) || 0;
        return !ts || (nowTs - ts) > ONLINE_ROOM_MAX_WAIT_AGE_MS;
    }
    if (room.status === 'active') {
        const lastActivity = Math.max(
            Number(room.hostLastSeenTs) || 0,
            Number(room.guestLastSeenTs) || 0,
            Number(room.clientTs) || 0
        );
        if (!lastActivity || (nowTs - lastActivity) > ONLINE_ROOM_ACTIVE_STALE_MS) {
            return true;
        }
    }
    return false;
}

async function fbExpireStaleOnlineRoomTx(code, sessionId = '') {
    if (!isFirebaseReady || !fbDb || !code) return false;
    const ref = fbDb.collection('rooms').doc(String(code));
    const nowTs = Date.now();
    try {
        const runTx = async (tx) => {
            const snap = await tx.get(ref);
            if (!snap.exists) return false;
            const d = snap.data() || {};
            if (['closed', 'abandoned', 'draw', 'finished'].includes(d.status)) return false;
            if (sessionId && d.sessionId && d.sessionId !== sessionId) return false;
            const nextStatus = d.status === 'waiting' ? 'closed' : 'abandoned';
            tx.update(ref, {
                status: nextStatus,
                closedReason: 'expired_stale',
                drawOfferBy: null,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
                clientTs: nowTs
            });
            return true;
        };
        if (typeof fbDb.runTransaction === 'function') {
            return await fbDb.runTransaction(runTx);
        }
    } catch (e) {}
    return false;
}

function fbSendUnloadDisconnectBeacon(code, side, roomStatus, sessionId = '') {
    if (typeof fetch !== 'function' || !code || !side) return;
    try {
        const nowTs = Date.now();
        const urlBase = `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents/rooms/${encodeURIComponent(String(code))}`;
        const token = (typeof window !== 'undefined' && window._ekFirebaseIdToken) ? window._ekFirebaseIdToken : '';
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        if (roomStatus === 'waiting') {
            const qs = 'updateMask.fieldPaths=status&updateMask.fieldPaths=closedReason&updateMask.fieldPaths=drawOfferBy&updateMask.fieldPaths=clientTs';
            fetch(`${urlBase}?${qs}`, {
                method: 'PATCH',
                keepalive: true,
                headers,
                body: JSON.stringify({
                    fields: {
                        status: { stringValue: 'closed' },
                        closedReason: { stringValue: 'host_left_waiting' },
                        drawOfferBy: { nullValue: null },
                        clientTs: { integerValue: String(nowTs) }
                    }
                })
            }).catch(() => {});
        } else if (roomStatus === 'active') {
            const qs = 'updateMask.fieldPaths=disconnectedSide&updateMask.fieldPaths=disconnectedAt&updateMask.fieldPaths=clientTs';
            fetch(`${urlBase}?${qs}`, {
                method: 'PATCH',
                keepalive: true,
                headers,
                body: JSON.stringify({
                    fields: {
                        disconnectedSide: { stringValue: String(side) },
                        disconnectedAt: { integerValue: String(nowTs) },
                        clientTs: { integerValue: String(nowTs) }
                    }
                })
            }).catch(() => {});
        }
    } catch (e) {}
}

async function fbCreateOnlineRoom(hostMetaOrName, hostAvatarUrl = '') {
    if (!isFirebaseReady || !fbDb) throw new Error('Firebase is offline.');
    const meta = (hostMetaOrName && typeof hostMetaOrName === 'object')
        ? hostMetaOrName
        : { name: hostMetaOrName, avatarUrl: hostAvatarUrl };
    const hostUid = (fbAuth && fbAuth.currentUser && fbAuth.currentUser.uid) ? fbAuth.currentUser.uid : '';
    const hostClientId = getOnlineClientSessionId();
    const hostEmailVerified = !!(fbAuth && fbAuth.currentUser && fbAuth.currentUser.emailVerified === true);

    let chosenCode = null;
    for (let attempt = 0; attempt < 8; attempt++) {
        const candidate = String(Math.floor(100000 + Math.random() * 900000));
        const roomRef = fbDb.collection('rooms').doc(candidate);
        let snap = null;
        try {
            snap = await roomRef.get({ source: 'server' });
        } catch (e) {
            snap = await roomRef.get().catch(() => null);
        }
        if (!snap || !snap.exists) {
            chosenCode = candidate;
            break;
        }
    }
    if (!chosenCode) throw new Error('Could not allocate a unique room code. Please try again.');

    const nowTs = Date.now();
    const sessionId = generateRoomSessionId();
    await fbDb.collection('rooms').doc(chosenCode).set({
        code: chosenCode,
        sessionId,
        hostUid,
        hostClientId,
        hostName: String(meta.name || 'Host').trim() || 'Host',
        hostSub: String(meta.sub || '').trim(),
        hostAvatar: String(meta.avatar || '♛').trim() || '♛',
        hostAvatarUrl: String(meta.avatarUrl || '').trim(),
        hostEmailVerified,
        guestUid: '',
        guestClientId: '',
        guestName: '',
        guestSub: '',
        guestAvatar: '',
        guestAvatarUrl: '',
        guestEmailVerified: false,
        status: 'waiting',
        clockLimit: Number(meta.clockLimit) || 0,
        moves: [],
        movesCount: 0,
        lastMove: null,
        drawOfferId: '',
        drawOfferBy: null,
        drawOfferStatus: 'none',
        drawOfferPly: -1,
        drawOfferTs: 0,
        drawOfferExpiresAt: 0,
        drawAcceptedBy: null,
        drawDeclinedBy: null,
        winnerSide: '',
        disconnectedSide: null,
        disconnectedAt: 0,
        hostLastSeenTs: nowTs,
        guestLastSeenTs: 0,
        clientTs: nowTs
    });
    if (typeof window !== 'undefined') {
        window._lastCreatedRoomSession = { code: chosenCode, sessionId };
    }
    return chosenCode;
}

async function fbJoinOnlineRoom(code, guestMetaOrName, guestAvatarUrl = '') {
    if (!isFirebaseReady || !fbDb) throw new Error('Firebase is offline.');
    const clean = String(code || '').trim();
    if (!/^\d{6}$/.test(clean)) throw new Error('Enter a valid 6-digit room code.');
    const meta = (guestMetaOrName && typeof guestMetaOrName === 'object')
        ? guestMetaOrName
        : { name: guestMetaOrName, avatarUrl: guestAvatarUrl };
    const ref = fbDb.collection('rooms').doc(clean);
    const guestUid = (fbAuth && fbAuth.currentUser && fbAuth.currentUser.uid) ? fbAuth.currentUser.uid : '';
    const guestClientId = getOnlineClientSessionId();
    const guestEmailVerified = !!(fbAuth && fbAuth.currentUser && fbAuth.currentUser.emailVerified === true);

    const runTx = async (tx) => {
        const doc = await tx.get(ref);
        if (!doc.exists) throw new Error('Room #' + clean + ' not found.');
        const room = doc.data() || {};
        if (['closed', 'abandoned', 'draw', 'finished'].includes(room.status)) {
            throw new Error('Room #' + clean + ' is closed or has already ended.');
        }
        const nowTs = Date.now();
        if (isRoomExpiredOrStale(room, nowTs)) {
            tx.update(ref, {
                status: room.status === 'waiting' ? 'closed' : 'abandoned',
                closedReason: 'expired',
                drawOfferBy: null,
                clientTs: nowTs
            });
            return { _txErrorMessage: 'Room #' + clean + ' has expired. Create a new room.' };
        }

        // Prevent same-account or same-browser-session host from joining their own room as Black
        if ((guestUid && room.hostUid && guestUid === room.hostUid) ||
            (!guestUid && !room.hostUid && room.hostClientId && guestClientId && room.hostClientId === guestClientId)) {
            throw new Error('You cannot join your own Online Friend room from the same account.');
        }

        if (room.status === 'active') {
            const isReturningGuest = (guestUid && room.guestUid && room.guestUid === guestUid) ||
                (!guestUid && room.guestClientId && guestClientId && room.guestClientId === guestClientId);
            if (isReturningGuest) {
                if (room.disconnectedSide === 'black' && room.disconnectedAt && (nowTs - Number(room.disconnectedAt)) > ONLINE_RECONNECT_GRACE_MS) {
                    tx.update(ref, { status: 'abandoned', winnerSide: 'white', abandonedBy: 'black', drawOfferBy: null, clientTs: nowTs });
                    return { _txErrorMessage: 'Room #' + clean + ' reconnect grace period has expired.' };
                }
                const reconnectPatch = {
                    guestLastSeenTs: nowTs,
                    clientTs: nowTs
                };
                if (room.disconnectedSide === 'black') {
                    reconnectPatch.disconnectedSide = null;
                    reconnectPatch.disconnectedAt = 0;
                }
                tx.update(ref, reconnectPatch);
                return { ...room, ...reconnectPatch, _reconnected: true };
            }
            throw new Error('Room #' + clean + ' is already occupied.');
        }

        const guestPatch = {
            guestUid,
            guestClientId,
            guestName: String(meta.name || 'Friend').trim() || 'Friend',
            guestSub: String(meta.sub || '').trim(),
            guestAvatar: String(meta.avatar || '♞').trim() || '♞',
            guestAvatarUrl: String(meta.avatarUrl || '').trim(),
            guestEmailVerified,
            status: 'active',
            disconnectedSide: null,
            disconnectedAt: 0,
            guestLastSeenTs: nowTs,
            clientTs: nowTs
        };
        tx.update(ref, guestPatch);
        return { ...room, ...guestPatch, _reconnected: false };
    };

    let result;
    if (typeof fbDb.runTransaction === 'function') {
        result = await fbDb.runTransaction(runTx);
    } else {
        const fallbackDoc = await ref.get();
        result = await runTx({
            get: async () => fallbackDoc,
            update: (r, data) => r.update(data)
        });
    }
    if (result && result._txErrorMessage) {
        throw new Error(result._txErrorMessage);
    }
    return result;
}

async function fbGetOnlineRoom(code) {
    if (!isFirebaseReady || !fbDb || !code) return null;
    const ref = fbDb.collection('rooms').doc(String(code).trim());
    let doc;
    try {
        doc = await ref.get({ source: 'server' });
    } catch (e) {
        doc = await ref.get();
    }
    return (doc && doc.exists) ? doc.data() : null;
}

async function fbSendOnlineMove(code, moveObj, movesCount, sessionId = '', side = '', terminalState = null, boardFen = '') {
    if (!isFirebaseReady || !fbDb || !code) return { ok: false, reason: 'offline' };
    const ref = fbDb.collection('rooms').doc(String(code));
    const callerUid = (fbAuth && fbAuth.currentUser && fbAuth.currentUser.uid) ? fbAuth.currentUser.uid : '';
    if (typeof window !== 'undefined') window._lastOnlineRoomWriteTs = Date.now();
    const applyMove = async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists) return { ok: false, reason: 'missing_room' };
        const d = snap.data() || {};
        if (['closed', 'abandoned', 'draw', 'finished'].includes(d.status)) {
            return { ok: false, reason: 'room_ended' };
        }
        if (sessionId && d.sessionId && d.sessionId !== sessionId) {
            return { ok: false, reason: 'session_mismatch' };
        }
        const prevMoves = Array.isArray(d.moves) ? d.moves.slice() : [];
        if (prevMoves.length >= movesCount) {
            return { ok: true, alreadySynced: true };
        }
        if (prevMoves.length !== movesCount - 1) {
            return { ok: false, reason: 'out_of_order', expectedPly: prevMoves.length + 1 };
        }
        const expectedSide = (prevMoves.length % 2 === 0) ? 'white' : 'black';
        if (side && side !== expectedSide) {
            return { ok: false, reason: 'not_your_turn', expectedSide };
        }
        const expectedSlotUid = expectedSide === 'white' ? (d.hostUid || '') : (d.guestUid || '');
        if (expectedSlotUid && callerUid !== expectedSlotUid) {
            return { ok: false, reason: 'unauthorized_turn' };
        }
        prevMoves.push(moveObj);
        const nowTs = Date.now();
        const patch = {
            lastMove: moveObj,
            moves: prevMoves,
            movesCount: prevMoves.length,
            disconnectedSide: null,
            disconnectedAt: 0,
            clientTs: nowTs
        };
        if (boardFen) {
            patch.boardFen = String(boardFen).slice(0, 120);
        }
        if (side === 'white') patch.hostLastSeenTs = nowTs;
        else if (side === 'black') patch.guestLastSeenTs = nowTs;
        // Playing a move expires any pending draw offer from previous ply
        if (d.drawOfferBy || d.drawOfferStatus === 'pending') {
            patch.drawOfferBy = null;
            patch.drawOfferStatus = 'expired';
            patch.drawOfferTs = nowTs;
        }
        if (terminalState && (terminalState.status === 'finished' || terminalState.status === 'draw')) {
            patch.status = terminalState.status;
            patch.winnerSide = terminalState.winnerSide || '';
            patch.drawOfferBy = null;
            patch.drawOfferStatus = 'expired';
        }
        tx.update(ref, patch);
        return { ok: true, movesCount: prevMoves.length };
    };
    try {
        if (typeof fbDb.runTransaction === 'function') {
            return await fbDb.runTransaction(applyMove);
        }
        const snap = await ref.get();
        return await applyMove({
            get: async () => snap,
            update: (r, data) => r.update(data)
        });
    } catch (e) {
        return { ok: false, reason: e.message || 'move_tx_failed' };
    }
}

async function fbSendDrawOfferTx(code, side, sessionId = '', currentPly = 0) {
    if (!isFirebaseReady || !fbDb || !code || !side) return { ok: false, reason: 'offline' };
    const ref = fbDb.collection('rooms').doc(String(code));
    const nowTs = Date.now();
    if (typeof window !== 'undefined') window._lastOnlineRoomWriteTs = nowTs;
    const runTx = async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists) return { ok: false, reason: 'missing_room' };
        const d = snap.data() || {};
        if (d.status !== 'active') return { ok: false, reason: 'not_active' };
        if (sessionId && d.sessionId && d.sessionId !== sessionId) return { ok: false, reason: 'session_mismatch' };
        const notExpired = !d.drawOfferExpiresAt || nowTs < Number(d.drawOfferExpiresAt);
        if (d.drawOfferBy && d.drawOfferStatus === 'pending' && notExpired) {
            return { ok: false, reason: 'offer_already_pending', drawOfferBy: d.drawOfferBy };
        }
        const offerId = 'draw_' + nowTs.toString(36) + '_' + Math.random().toString(36).slice(2, 6);
        tx.update(ref, {
            drawOfferId: offerId,
            drawOfferBy: side,
            drawOfferStatus: 'pending',
            drawOfferPly: Number(currentPly) || 0,
            drawOfferTs: nowTs,
            drawOfferExpiresAt: nowTs + ONLINE_DRAW_OFFER_TTL_MS,
            drawDeclinedBy: null,
            clientTs: nowTs
        });
        return { ok: true, offerId, drawOfferTs: nowTs };
    };
    try {
        if (typeof fbDb.runTransaction === 'function') {
            return await fbDb.runTransaction(runTx);
        }
        const snap = await ref.get();
        return await runTx({ get: async () => snap, update: (r, data) => r.update(data) });
    } catch (e) {
        return { ok: false, reason: e.message || 'draw_offer_failed' };
    }
}

async function fbRespondDrawOfferTx(code, side, accept, offerId = '', sessionId = '') {
    if (!isFirebaseReady || !fbDb || !code || !side) return { ok: false, reason: 'offline' };
    const ref = fbDb.collection('rooms').doc(String(code));
    const nowTs = Date.now();
    if (typeof window !== 'undefined') window._lastOnlineRoomWriteTs = nowTs;
    const runTx = async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists) return { ok: false, reason: 'missing_room' };
        const d = snap.data() || {};
        if (d.status === 'draw') return { ok: true, accepted: true, status: 'draw', alreadyEnded: true };
        if (d.status !== 'active') return { ok: false, reason: 'not_active' };
        if (sessionId && d.sessionId && d.sessionId !== sessionId) return { ok: false, reason: 'session_mismatch' };
        if (d.drawOfferStatus !== 'pending' || !d.drawOfferBy || d.drawOfferBy === side) {
            return { ok: false, reason: 'expired_or_stale' };
        }
        if (offerId && d.drawOfferId && d.drawOfferId !== offerId) {
            return { ok: false, reason: 'expired_or_stale' };
        }
        if (d.drawOfferExpiresAt && nowTs > Number(d.drawOfferExpiresAt)) {
            tx.update(ref, {
                drawOfferBy: null,
                drawOfferStatus: 'expired',
                drawOfferTs: nowTs
            });
            return { ok: false, reason: 'expired_or_stale' };
        }
        if (accept) {
            tx.update(ref, {
                status: 'draw',
                winnerSide: 'draw',
                drawOfferBy: null,
                drawOfferStatus: 'accepted',
                drawAcceptedBy: side,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
                clientTs: nowTs
            });
            return { ok: true, accepted: true, status: 'draw' };
        }
        tx.update(ref, {
            drawOfferBy: null,
            drawOfferStatus: 'declined',
            drawDeclinedBy: side,
            drawOfferTs: nowTs,
            clientTs: nowTs
        });
        return { ok: true, accepted: false, status: 'active' };
    };
    try {
        if (typeof fbDb.runTransaction === 'function') {
            return await fbDb.runTransaction(runTx);
        }
        const snap = await ref.get();
        return await runTx({ get: async () => snap, update: (r, data) => r.update(data) });
    } catch (e) {
        return { ok: false, reason: e.message || 'draw_respond_failed' };
    }
}

async function fbMarkOnlineDisconnected(code, side, isDisconnected, sessionId = '', isRoutineHeartbeat = false) {
    if (!isFirebaseReady || !fbDb || !code || !side) return;
    const ref = fbDb.collection('rooms').doc(String(code));
    const nowTs = Date.now();
    const fieldTs = side === 'white' ? 'hostLastSeenTs' : 'guestLastSeenTs';
    if (typeof window !== 'undefined') window._lastOnlineRoomWriteTs = nowTs;
    try {
        // Routine liveness heartbeats use lightweight field update (zero transaction contention with moves/draws)
        if (!isDisconnected && isRoutineHeartbeat) {
            await ref.update({ [fieldTs]: nowTs });
            return;
        }
        const runTx = async (tx) => {
            const snap = await tx.get(ref);
            if (!snap.exists) return;
            const d = snap.data() || {};
            if (d.status !== 'active') return;
            if (sessionId && d.sessionId && d.sessionId !== sessionId) return;
            if (isDisconnected) {
                if (!d.disconnectedSide) {
                    tx.update(ref, {
                        disconnectedSide: side,
                        disconnectedAt: nowTs,
                        clientTs: nowTs
                    });
                }
            } else {
                const patch = { [fieldTs]: nowTs, clientTs: nowTs };
                if (d.disconnectedSide === side) {
                    patch.disconnectedSide = null;
                    patch.disconnectedAt = 0;
                }
                tx.update(ref, patch);
            }
        };
        if (typeof fbDb.runTransaction === 'function') {
            await fbDb.runTransaction(runTx);
        }
    } catch (e) {}
}

async function fbClaimOnlineDisconnectForfeitTx(code, claimantSide, sessionId = '') {
    if (!isFirebaseReady || !fbDb || !code || !claimantSide) return { ok: false };
    const ref = fbDb.collection('rooms').doc(String(code));
    const nowTs = Date.now();
    try {
        const runTx = async (tx) => {
            const snap = await tx.get(ref);
            if (!snap.exists) return { ok: false };
            const d = snap.data() || {};
            if (d.status !== 'active') return { ok: false, status: d.status };
            if (sessionId && d.sessionId && d.sessionId !== sessionId) return { ok: false };
            if (!d.disconnectedSide || d.disconnectedSide === claimantSide || !d.disconnectedAt) {
                return { ok: false };
            }
            if (nowTs - Number(d.disconnectedAt) < ONLINE_RECONNECT_GRACE_MS) {
                return { ok: false, waitingGrace: true };
            }
            tx.update(ref, {
                status: 'abandoned',
                winnerSide: claimantSide,
                abandonedBy: d.disconnectedSide,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
                clientTs: nowTs
            });
            return { ok: true, winnerSide: claimantSide };
        };
        if (typeof fbDb.runTransaction === 'function') {
            return await fbDb.runTransaction(runTx);
        }
    } catch (e) {}
    return { ok: false };
}

function fbListenOnlineRoom(code, onUpdate) {
    if (!isFirebaseReady || !fbDb || !code) return null;
    let seenServerRoomSnap = false;
    return fbDb.collection('rooms').doc(String(code)).onSnapshot(doc => {
        if (typeof onUpdate !== 'function') return;
        const isFromCache = !!(doc && doc.metadata && doc.metadata.fromCache === true);
        if (!isFromCache) {
            seenServerRoomSnap = true;
        } else if (!seenServerRoomSnap) {
            // Never hydrate an active/stale room from cold IndexedDB cache before first server confirmation
            return;
        }
        if (doc.exists) {
            onUpdate(doc.data());
        } else {
            onUpdate({ _roomDeleted: true });
        }
    }, err => {
        console.warn('Online room listener error:', err);
        if (typeof onUpdate === 'function') {
            onUpdate({ _listenerError: (err && err.message) ? err.message : 'Connection interrupted' });
        }
    });
}

async function fbLeaveOnlineRoom(code, leaverSide, reason = 'left') {
    if (!isFirebaseReady || !fbDb || !code) return;
    const ref = fbDb.collection('rooms').doc(String(code));
    try {
        const applyClose = async (tx) => {
            const snap = await tx.get(ref);
            if (!snap.exists) return;
            const d = snap.data() || {};
            if (['closed', 'abandoned', 'draw', 'finished'].includes(d.status)) return;

            if (d.status === 'waiting') {
                tx.update(ref, {
                    status: 'closed',
                    closedReason: 'host_left_waiting',
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
                    clientTs: Date.now()
                });
            } else if (reason === 'finished') {
                tx.update(ref, {
                    status: 'finished',
                    winnerSide: leaverSide || '',
                    drawOfferBy: null,
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
                    clientTs: Date.now()
                });
            } else {
                tx.update(ref, {
                    status: 'abandoned',
                    winnerSide: leaverSide === 'white' ? 'black' : 'white',
                    abandonedBy: leaverSide || '',
                    drawOfferBy: null,
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
                    clientTs: Date.now()
                });
            }
        };
        if (typeof fbDb.runTransaction === 'function') {
            await fbDb.runTransaction(applyClose);
        } else {
            const snap = await ref.get();
            await applyClose({
                get: async () => snap,
                update: (r, data) => r.update(data)
            });
        }
    } catch (e) {}
}

function fbListenAppConfigSettings(onConfigChange) {
    if (!isFirebaseReady || !fbDb || typeof onConfigChange !== 'function') return null;
    try {
        return fbDb.collection('appConfig').doc('settings').onSnapshot(doc => {
            if (doc && doc.metadata && doc.metadata.fromCache === true) return;
            if (doc && doc.exists) {
                onConfigChange(doc.data() || {});
            }
        }, () => {});
    } catch (e) {
        return null;
    }
}

async function fbRecordCompletedMatchTx({ matchId, opponent, result, mode, moves, dateStr, timestamp, pointsAwarded = 0, ratingDelta = 0, botDiff = null, roomCode = '' }) {
    if (!isFirebaseReady || !fbDb || !fbAuth || !fbAuth.currentUser || !matchId) {
        return { ok: false, offline: true };
    }
    const uid = fbAuth.currentUser.uid;
    const cleanMatchId = String(matchId).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
    if (!cleanMatchId) return { ok: false, reason: 'invalid_match_id' };

    const userRef = fbDb.collection('users').doc(uid);
    const lbRef = fbDb.collection('leaderboard').doc(uid);
    const matchRef = userRef.collection('matches').doc(cleanMatchId);
    const verifiedFlag = fbAuth.currentUser.emailVerified === true;

    try {
        return await fbDb.runTransaction(async (tx) => {
            const [userSnap, matchSnap, lbSnap] = await Promise.all([
                tx.get(userRef),
                tx.get(matchRef),
                tx.get(lbRef)
            ]);
            if (matchSnap.exists) {
                return { ok: true, alreadyRecorded: true };
            }

            const prev = userSnap.exists ? (userSnap.data() || {}) : {};
            const prevWins = Math.max(0, Number(prev.wins) || 0);
            const prevLosses = Math.max(0, Number(prev.losses) || 0);
            const prevDraws = Math.max(0, Number(prev.draws) || 0);
            const prevPts = Math.max(0, Number(prev.points) || 0);
            const prevCurStreak = Math.max(0, Number(prev.currentStreak) || 0);
            const prevBestStreak = Math.max(0, Number(prev.bestStreak) || 0);
            const prevRating = Number(prev.rating) || 1200;

            const isWin = result === 'WIN';
            const isLoss = result === 'DEFEAT';
            const isDraw = result === 'DRAW';

            const nextWins = prevWins + (isWin ? 1 : 0);
            const nextLosses = prevLosses + (isLoss ? 1 : 0);
            const nextDraws = prevDraws + (isDraw ? 1 : 0);
            const nextMatches = nextWins + nextLosses + nextDraws;
            const nextWinRate = computeLeaderboardWinRate(nextWins, nextLosses, nextDraws);
            const nextCurStreak = isWin ? (prevCurStreak + 1) : (isLoss ? 0 : prevCurStreak);
            const nextBestStreak = Math.max(prevBestStreak, nextCurStreak);
            const nextPts = prevPts + Math.max(0, Math.min(25, Number(pointsAwarded) || 0));
            const nextRating = Math.max(400, Math.min(3200, prevRating + Math.max(-40, Math.min(40, Number(ratingDelta) || 0))));
            const nowTs = Number(timestamp) || Date.now();
            const nextRankTs = (nextPts !== prevPts || nextWins !== prevWins) ? nowTs : (Number(prev.rankTimestamp) || Number(prev.joinedTimestamp) || nowTs);

            const nextBots = JSON.parse(JSON.stringify(prev.botRecords || { 1: {w:0,l:0,d:0}, 2: {w:0,l:0,d:0}, 3: {w:0,l:0,d:0}, 4: {w:0,l:0,d:0} }));
            if (botDiff && nextBots[botDiff]) {
                if (isWin) nextBots[botDiff].w = (nextBots[botDiff].w || 0) + 1;
                else if (isLoss) nextBots[botDiff].l = (nextBots[botDiff].l || 0) + 1;
                else nextBots[botDiff].d = (nextBots[botDiff].d || 0) + 1;
            }

            tx.set(matchRef, {
                matchId: cleanMatchId,
                roomCode: String(roomCode || ''),
                opponent: String(opponent || 'Opponent'),
                result: String(result || 'DRAW'),
                mode: String(mode || 'Match'),
                moves: Math.max(0, parseInt(moves, 10) || 0),
                date: String(dateStr || ''),
                timestamp: nowTs
            });

            if (userSnap.exists) {
                tx.update(userRef, {
                    wins: nextWins,
                    losses: nextLosses,
                    draws: nextDraws,
                    matches: nextMatches,
                    winRate: nextWinRate,
                    rankTimestamp: nextRankTs,
                    currentStreak: nextCurStreak,
                    bestStreak: nextBestStreak,
                    rating: nextRating,
                    points: nextPts,
                    botRecords: nextBots,
                    lastMatchRewardId: cleanMatchId,
                    emailVerified: verifiedFlag,
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            }

            const rawName = String(prev.showName || fbAuth.currentUser.displayName || prev.userId || '').trim();
            if (rawName && rawName !== 'Guest Player') {
                const lbUpdate = {
                    uid: uid,
                    userId: prev.userId || '',
                    showName: rawName,
                    avatar: prev.avatar || '👑',
                    avatarUrl: prev.avatarUrl || '',
                    emailVerified: verifiedFlag,
                    wins: nextWins,
                    losses: nextLosses,
                    draws: nextDraws,
                    winRate: nextWinRate,
                    rankTimestamp: nextRankTs,
                    points: nextPts,
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                };
                if (lbSnap.exists) {
                    tx.update(lbRef, lbUpdate);
                } else {
                    tx.set(lbRef, lbUpdate, { merge: true });
                }
            }

            return {
                ok: true,
                alreadyRecorded: false,
                wins: nextWins,
                losses: nextLosses,
                draws: nextDraws,
                matches: nextMatches,
                winRate: nextWinRate,
                rankTimestamp: nextRankTs,
                currentStreak: nextCurStreak,
                bestStreak: nextBestStreak,
                rating: nextRating,
                points: nextPts,
                botRecords: nextBots
            };
        });
    } catch (e) {
        console.warn('fbRecordCompletedMatchTx warning:', e);
        return { ok: false, error: e.message || 'match_tx_failed' };
    }
}

async function fbLoadMatchHistory(uid, maxCount = 20) {
    if (!isFirebaseReady || !fbDb || !uid) return [];
    try {
        let snap;
        try {
            snap = await fbDb.collection('users').doc(uid).collection('matches').orderBy('timestamp', 'desc').limit(maxCount).get({ source: 'server' });
        } catch (netErr) {
            snap = await fbDb.collection('users').doc(uid).collection('matches').orderBy('timestamp', 'desc').limit(maxCount).get();
        }
        const out = [];
        snap.forEach(doc => {
            const d = doc.data() || {};
            out.push({
                matchId: d.matchId || doc.id,
                opponent: d.opponent || 'Opponent',
                result: d.result || 'DRAW',
                mode: d.mode || 'Match',
                moves: Number(d.moves) || 0,
                date: d.date || '',
                timestamp: Number(d.timestamp) || 0
            });
        });
        return out;
    } catch (e) {
        console.warn('fbLoadMatchHistory warning:', e);
        return [];
    }
}

async function fbFetchAppConfigSettings() {
    // Try server-fresh Firestore read first, then uncached REST endpoint as fallback (never stale persistence cache)
    const unwrapVal = (v) => {
        if (v === undefined || v === null) return '';
        return String(typeof v === 'object' && v.stringValue !== undefined ? v.stringValue : v).trim();
    };
    const parseDocData = (obj) => {
        if (!obj || typeof obj !== 'object') return null;
        const normalized = {};
        for (const [k, v] of Object.entries(obj)) {
            const cleanKey = String(k).trim();
            if (v !== undefined && v !== null) {
                normalized[cleanKey] = unwrapVal(v);
            }
        }
        const minVer = normalized.minVersion || '';
        const minWeb = normalized.minWebVersion || '';
        const minAnd = normalized.minAndroidVersion || '';
        if (!minVer && !minWeb && !minAnd) return null;
        return {
            ...normalized,
            minVersion: minVer || minWeb || minAnd,
            minWebVersion: minWeb || minVer || '',
            minAndroidVersion: minAnd || minVer || '',
            androidUpdateUrl: normalized.androidUpdateUrl || normalized.playStoreUrl || '',
            raw: obj
        };
    };

    if (typeof isFirebaseReady !== 'undefined' && isFirebaseReady && typeof fbDb !== 'undefined' && fbDb) {
        try {
            const cfg = await fbDb.collection('appConfig').doc('settings').get({ source: 'server' });
            if (cfg && cfg.exists) {
                const parsed = parseDocData(cfg.data());
                if (parsed) return parsed;
            }
        } catch (serverErr) {
            // Fall through to uncached REST fetch below (never silently serve stale cache when online)
        }
    }

    if (typeof fetch === 'function') {
        const restUrl = `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents/appConfig/settings?t=${Date.now()}`;
        const resp = await fetch(restUrl, { method: 'GET', cache: 'no-store' });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const json = await resp.json();
        const parsed = parseDocData(json && json.fields ? json.fields : json);
        if (parsed) return parsed;
    }
    return null;
}

async function fbLoadLeaderboard(sortBy = 'points', maxResults = 50) {
    if (typeof window !== 'undefined') window._fbLeaderboardError = null;
    if (!isFirebaseReady || !fbDb) {
        if (typeof window !== 'undefined') window._fbLeaderboardError = 'Firebase is offline or still initializing.';
        return [];
    }
    const field = (sortBy === 'wins') ? 'wins' : 'points';
    try {
        let snap;
        try {
            snap = await fbDb.collection('leaderboard').orderBy(field, 'desc').limit(maxResults).get({ source: 'server' });
        } catch (serverErr) {
            snap = await fbDb.collection('leaderboard').orderBy(field, 'desc').limit(maxResults).get();
        }
        const rows = [];
        const seenUids = new Set();
        snap.forEach(doc => {
            const d = doc.data() || {};
            const uid = doc.id || '';
            if (!uid || seenUids.has(uid)) return;
            if (d.uid && d.uid !== uid) return; // Reject tampered UID mismatch
            const cleanName = String(d.showName || d.userId || '').trim();
            if (!cleanName || cleanName === 'Guest Player') return;
            seenUids.add(uid);
            const w = Math.max(0, Number(d.wins) || 0);
            const l = Math.max(0, Number(d.losses) || 0);
            const dr = Math.max(0, Number(d.draws) || 0);
            const computedWr = (typeof d.winRate === 'number' && Number.isFinite(d.winRate))
                ? Math.max(0, Math.min(100, d.winRate))
                : computeLeaderboardWinRate(w, l, dr);
            rows.push({
                id: (d.userId || uid).toLowerCase(),
                uid: uid,
                name: cleanName,
                avatar: d.avatar || '👑',
                avatarUrl: d.avatarUrl || '',
                emailVerified: d.emailVerified === true,
                points: Number(d.points) || 0,
                wins: w,
                losses: l,
                draws: dr,
                winRate: computedWr,
                rankTimestamp: Number(d.rankTimestamp) || 0
            });
        });
        return rows;
    } catch (e) {
        console.warn('Leaderboard fetch error:', e);
        if (typeof window !== 'undefined') window._fbLeaderboardError = e.message || 'Unable to load global leaderboard.';
        return [];
    }
}

async function fbSavePreferences(prefs) {
    if (!isFirebaseReady || !fbDb || !fbAuth || !fbAuth.currentUser) {
        return false;
    }
    try {
        const uid = fbAuth.currentUser.uid;
        await fbDb.collection('users').doc(uid).set({
            preferences: prefs,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
        return true;
    } catch (e) {
        return false;
    }
}

async function fbSubmitContactMessage(payload) {
    if (!isFirebaseReady || !fbDb) {
        throw new Error('Firebase service is offline. Please try again when connected.');
    }
    const docData = {
        name: String(payload.name || '').trim().slice(0, 80),
        email: String(payload.email || '').trim().slice(0, 120),
        subject: String(payload.subject || '').trim().slice(0, 120),
        message: String(payload.message || '').trim().slice(0, 2000),
        uid: (fbAuth && fbAuth.currentUser) ? fbAuth.currentUser.uid : 'guest',
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    const safeName = (docData.name || 'Player').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 24) || 'Player';
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const suffix = Math.random().toString(36).slice(2, 6);
    const customId = `${safeName}_${stamp}_${suffix}`;
    await fbDb.collection('contactMessages').doc(customId).set(docData);
    fbLogEvent('contact_form_submitted', { messageId: customId });
    return customId;
}

async function fbSaveDailyPuzzle(dateStr, completedIndices, pointsEarned, extraFields = {}) {
    if (!isFirebaseReady || !fbDb || !fbAuth || !fbAuth.currentUser) {
        return false;
    }
    try {
        const uid = fbAuth.currentUser.uid;
        const payload = {
            completed: Array.isArray(completedIndices) ? completedIndices.slice(0, 6) : [],
            pointsEarned: Number(pointsEarned) || 0,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        if (Array.isArray(extraFields.completedIds)) payload.completedIds = extraFields.completedIds.slice(0, 6);
        if (Array.isArray(extraFields.rewardedIds)) payload.rewardedIds = extraFields.rewardedIds.slice(0, 6);
        if (typeof extraFields.bonusUnlocked === 'boolean') payload.bonusUnlocked = extraFields.bonusUnlocked;
        await fbDb.collection('users').doc(uid).collection('dailyPuzzles').doc(dateStr).set(payload, { merge: true });
        return true;
    } catch (e) {
        console.warn('Could not save daily puzzle to Firestore:', e);
        return false;
    }
}

async function fbLoadDailyPuzzle(dateStr) {
    if (!isFirebaseReady || !fbDb || !fbAuth || !fbAuth.currentUser) {
        return null;
    }
    try {
        const uid = fbAuth.currentUser.uid;
        const ref = fbDb.collection('users').doc(uid).collection('dailyPuzzles').doc(dateStr);
        let doc;
        try {
            doc = await ref.get({ source: 'server' });
        } catch (netErr) {
            doc = await ref.get();
        }
        if (doc.exists) {
            return doc.data();
        }
        return null;
    } catch (e) {
        return null;
    }
}

async function fbLoadRewardedPuzzleIds(dateStr = null) {
    if (!isFirebaseReady || !fbDb || !fbAuth || !fbAuth.currentUser) {
        return [];
    }
    try {
        const uid = fbAuth.currentUser.uid;
        let query = fbDb.collection('users').doc(uid).collection('rewardedPuzzles');
        if (dateStr) query = query.where('dateStr', '==', dateStr);
        const snap = await query.get();
        const ids = [];
        snap.forEach(doc => ids.push(doc.id));
        return ids;
    } catch (e) {
        return [];
    }
}

async function fbUnlockBonusPuzzleTx(dateStr) {
    if (!isFirebaseReady || !fbDb || !fbAuth || !fbAuth.currentUser) {
        return { ok: false, offline: true };
    }
    const uid = fbAuth.currentUser.uid;
    const dailyRef = fbDb.collection('users').doc(uid).collection('dailyPuzzles').doc(dateStr);
    try {
        return await fbDb.runTransaction(async (tx) => {
            const snap = await tx.get(dailyRef);
            const d = snap.exists ? (snap.data() || {}) : {};
            const completedIds = Array.isArray(d.completedIds) ? d.completedIds : [];
            const completedSlots = Array.isArray(d.completed) ? d.completed : [];
            if (completedIds.length < 5 && completedSlots.length < 5) {
                return { ok: false, reason: 'incomplete_free_puzzles' };
            }
            if (d.bonusUnlocked === true) {
                return { ok: true, alreadyUnlocked: true };
            }
            tx.set(dailyRef, {
                bonusUnlocked: true,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true });
            return { ok: true, alreadyUnlocked: false };
        });
    } catch (e) {
        console.warn('fbUnlockBonusPuzzleTx warning:', e);
        return { ok: false, error: e.message || 'unlock_failed' };
    }
}

async function fbClaimDailyPuzzleRewardTx({ dateStr, puzzleId, slotIndex, pointsAwarded, proofMove }) {
    if (!isFirebaseReady || !fbDb || !fbAuth || !fbAuth.currentUser) {
        return { ok: false, offline: true };
    }
    const uid = fbAuth.currentUser.uid;
    const cleanDate = String(dateStr || '').trim();
    const cleanPuzzleId = String(puzzleId || '').trim();
    const slot = parseInt(slotIndex, 10);
    const proof = String(proofMove || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate) || !cleanPuzzleId || Number.isNaN(slot) || slot < 0 || slot > 5 || proof.length < 4) {
        return { ok: false, awarded: false, reason: 'invalid_argument' };
    }

    const rewardKey = `${cleanDate}__${cleanPuzzleId}`;
    const safePoints = Math.max(5, Math.min(50, parseInt(pointsAwarded, 10) || 25));
    const userRef = fbDb.collection('users').doc(uid);
    const lbRef = fbDb.collection('leaderboard').doc(uid);
    const dailyRef = userRef.collection('dailyPuzzles').doc(cleanDate);
    const rewardRef = userRef.collection('rewardedPuzzles').doc(rewardKey);

    try {
        return await fbDb.runTransaction(async (tx) => {
            const [userSnap, dailySnap, rewardSnap, lbSnap] = await Promise.all([
                tx.get(userRef),
                tx.get(dailyRef),
                tx.get(rewardRef),
                tx.get(lbRef)
            ]);
            if (rewardSnap.exists) {
                return { ok: true, awarded: false, reason: 'already_rewarded', pointsAwarded: 0 };
            }
            const dailyData = dailySnap.exists ? (dailySnap.data() || {}) : {};
            const completedSlots = Array.isArray(dailyData.completed) ? [...dailyData.completed] : [];
            const completedIds = Array.isArray(dailyData.completedIds) ? [...dailyData.completedIds] : [];
            const rewardedIds = Array.isArray(dailyData.rewardedIds) ? [...dailyData.rewardedIds] : [];
            const bonusUnlocked = dailyData.bonusUnlocked === true;

            if (slot === 5 && !bonusUnlocked) {
                return { ok: false, awarded: false, reason: 'bonus_locked', pointsAwarded: 0 };
            }
            const maxAllowed = bonusUnlocked ? 6 : 5;
            if (rewardedIds.includes(cleanPuzzleId) || rewardedIds.includes(rewardKey) || rewardedIds.length >= maxAllowed) {
                return { ok: true, awarded: false, reason: 'daily_limit_or_duplicate', pointsAwarded: 0 };
            }

            if (!completedSlots.includes(slot)) completedSlots.push(slot);
            if (!completedIds.includes(cleanPuzzleId)) completedIds.push(cleanPuzzleId);
            rewardedIds.push(cleanPuzzleId);

            const prevUser = userSnap.exists ? (userSnap.data() || {}) : {};
            const prevPts = Number(prevUser.points) || 0;
            const prevPuzzles = Number(prevUser.puzzles) || 0;
            const nextPts = prevPts + safePoints;
            const nextPuzzles = prevPuzzles + 1;
            const nowTs = Date.now();
            const w = Math.max(0, Number(prevUser.wins) || 0);
            const l = Math.max(0, Number(prevUser.losses) || 0);
            const dr = Math.max(0, Number(prevUser.draws) || 0);

            // Update dailyPuzzles first so getAfter() in rewardedPuzzles rule validates bonusUnlocked
            tx.set(dailyRef, {
                completed: completedSlots.slice(0, 6),
                completedIds: completedIds.slice(0, 6),
                rewardedIds: rewardedIds.slice(0, 6),
                bonusUnlocked,
                pointsEarned: (Number(dailyData.pointsEarned) || 0) + safePoints,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true });

            // Create immutable one-time ledger entry (firestore.rules rejects update/delete or duplicate create)
            tx.set(rewardRef, {
                puzzleId: rewardKey,
                dateStr: cleanDate,
                slotIndex: slot,
                pointsAwarded: safePoints,
                proofMove: proof,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            if (userSnap.exists) {
                tx.update(userRef, {
                    points: nextPts,
                    puzzles: nextPuzzles,
                    lastPuzzleRewardId: rewardKey,
                    rankTimestamp: nowTs,
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            }

            const rawLbName = String(prevUser.showName || fbAuth.currentUser.displayName || prevUser.userId || '').trim();
            if (lbSnap.exists) {
                tx.update(lbRef, {
                    uid: uid,
                    points: nextPts,
                    rankTimestamp: nowTs,
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            } else if (userSnap.exists && rawLbName && rawLbName !== 'Guest Player') {
                tx.set(lbRef, {
                    uid: uid,
                    userId: prevUser.userId || '',
                    showName: rawLbName,
                    avatar: prevUser.avatar || '👑',
                    avatarUrl: prevUser.avatarUrl || '',
                    emailVerified: fbAuth.currentUser.emailVerified === true,
                    wins: w,
                    losses: l,
                    draws: dr,
                    winRate: computeLeaderboardWinRate(w, l, dr),
                    rankTimestamp: nowTs,
                    points: nextPts,
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                }, { merge: true });
            }

            return { ok: true, awarded: true, pointsAwarded: safePoints, totalPoints: nextPts, puzzlesSolved: nextPuzzles, rewardId: rewardKey };
        });
    } catch (e) {
        console.warn('fbClaimDailyPuzzleRewardTx rejected/failed:', e);
        return { ok: false, awarded: false, reason: e.code || e.message || 'tx_failed', pointsAwarded: 0 };
    }
}

async function fbClaimDailyLoginStreakTx({ dateStr, streak, bonus }) {
    if (!isFirebaseReady || !fbDb || !fbAuth || !fbAuth.currentUser) {
        return { ok: false, offline: true };
    }
    const uid = fbAuth.currentUser.uid;
    const cleanDate = String(dateStr || '').trim();
    const safeStreak = Math.max(1, parseInt(streak, 10) || 1);
    const safeBonus = Math.max(25, Math.min(95, parseInt(bonus, 10) || 35));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
        return { ok: false, awarded: false, reason: 'invalid_date' };
    }
    const userRef = fbDb.collection('users').doc(uid);
    const lbRef = fbDb.collection('leaderboard').doc(uid);
    const loginRef = userRef.collection('dailyLogins').doc(cleanDate);
    try {
        return await fbDb.runTransaction(async (tx) => {
            const [userSnap, loginSnap, lbSnap] = await Promise.all([
                tx.get(userRef),
                tx.get(loginRef),
                tx.get(lbRef)
            ]);
            if (loginSnap.exists) {
                const uData = userSnap.exists ? (userSnap.data() || {}) : {};
                return { ok: true, awarded: false, alreadyClaimed: true, points: Number(uData.points) || 0 };
            }
            const prev = userSnap.exists ? (userSnap.data() || {}) : {};
            const nextPts = Math.max(0, Number(prev.points) || 0) + safeBonus;
            const nowTs = Date.now();
            tx.set(loginRef, {
                dateStr: cleanDate,
                streak: safeStreak,
                bonus: safeBonus,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            if (userSnap.exists) {
                tx.update(userRef, {
                    points: nextPts,
                    lastLoginDate: cleanDate,
                    loginStreak: safeStreak,
                    rankTimestamp: nowTs,
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            }
            if (lbSnap.exists) {
                tx.update(lbRef, {
                    uid: uid,
                    points: nextPts,
                    rankTimestamp: nowTs,
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            }
            return { ok: true, awarded: true, points: nextPts, bonus: safeBonus, streak: safeStreak };
        });
    } catch (e) {
        console.warn('fbClaimDailyLoginStreakTx warning:', e);
        return { ok: false, awarded: false, reason: e.code || e.message || 'tx_failed' };
    }
}

async function fbClaimRewardedAdPointsTx({ rewardId, pointsAwarded }) {
    if (!isFirebaseReady || !fbDb || !fbAuth || !fbAuth.currentUser) {
        return { ok: false, offline: true };
    }
    const uid = fbAuth.currentUser.uid;
    const cleanId = String(rewardId || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
    const safePts = Math.max(1, Math.min(50, parseInt(pointsAwarded, 10) || 50));
    if (!cleanId) return { ok: false, awarded: false, reason: 'invalid_reward_id' };
    const userRef = fbDb.collection('users').doc(uid);
    const lbRef = fbDb.collection('leaderboard').doc(uid);
    const adRef = userRef.collection('rewardedAds').doc(cleanId);
    try {
        return await fbDb.runTransaction(async (tx) => {
            const [userSnap, adSnap, lbSnap] = await Promise.all([
                tx.get(userRef),
                tx.get(adRef),
                tx.get(lbRef)
            ]);
            if (adSnap.exists) {
                const uData = userSnap.exists ? (userSnap.data() || {}) : {};
                return { ok: true, awarded: false, alreadyClaimed: true, points: Number(uData.points) || 0 };
            }
            const prev = userSnap.exists ? (userSnap.data() || {}) : {};
            const nextPts = Math.max(0, Number(prev.points) || 0) + safePts;
            const nowTs = Date.now();
            tx.set(adRef, {
                rewardId: cleanId,
                pointsAwarded: safePts,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            if (userSnap.exists) {
                tx.update(userRef, {
                    points: nextPts,
                    lastAdRewardId: cleanId,
                    rankTimestamp: nowTs,
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            }
            if (lbSnap.exists) {
                tx.update(lbRef, {
                    uid: uid,
                    points: nextPts,
                    rankTimestamp: nowTs,
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            }
            return { ok: true, awarded: true, points: nextPts, pointsAwarded: safePts };
        });
    } catch (e) {
        console.warn('fbClaimRewardedAdPointsTx warning:', e);
        return { ok: false, awarded: false, reason: e.code || e.message || 'tx_failed' };
    }
}

async function fbSavePuzzleStreak(streak, lastDate) {
    if (!isFirebaseReady || !fbDb || !fbAuth || !fbAuth.currentUser) {
        return false;
    }
    try {
        const uid = fbAuth.currentUser.uid;
        await fbDb.collection('users').doc(uid).collection('puzzleStreaks').doc('current').set({
            streak: streak || 0,
            lastDate: lastDate || '',
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        return true;
    } catch (e) {
        return false;
    }
}

async function fbLoadPuzzleStreak() {
    if (!isFirebaseReady || !fbDb || !fbAuth || !fbAuth.currentUser) {
        return null;
    }
    try {
        const uid = fbAuth.currentUser.uid;
        const doc = await fbDb.collection('users').doc(uid).collection('puzzleStreaks').doc('current').get();
        if (doc.exists) {
            return doc.data();
        }
        return null;
    } catch (e) {
        return null;
    }
}

// =========================================================
// 3. FIREBASE ANALYTICS TRACKING
// =========================================================

function fbLogEvent(eventName, params = {}) {
    try {
        if (fbAnalytics && typeof fbAnalytics.logEvent === 'function') {
            fbAnalytics.logEvent(eventName, params);
        }
    } catch (e) {}
}

if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', initFirebaseService);
}
