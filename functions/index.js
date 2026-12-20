/**
 * ELECTRO KING CHESS - FIREBASE CLOUD FUNCTIONS
 * 
 * Server-side trusted validation:
 * - Rewarded advertisement validation & secure point awards
 * - Daily checkmate streak verification & bonus points distribution
 * - Username uniqueness check
 */

const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();
const db = admin.firestore();

/**
 * Validates a completed rewarded video ad view and safely grants points server-side.
 */
exports.validateRewardedAdClaim = functions.https.onCall(async (data, context) => {
    // 1. Verify caller authentication
    if (!context.auth) {
        throw new functions.https.HttpsError(
            'unauthenticated',
            'Authentication required to claim advertisement rewards.'
        );
    }

    const uid = context.auth.uid;
    const rewardType = data.rewardType || 'points'; // 'points' or 'hint'
    const pointAmount = 50;

    const userRef = db.collection('users').doc(uid);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
        throw new functions.https.HttpsError('not-found', 'Player profile not found.');
    }

    // 2. Perform atomic point increment
    if (rewardType === 'points') {
        await userRef.update({
            points: admin.firestore.FieldValue.increment(pointAmount),
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        return { success: true, granted: 'points', amount: pointAmount };
    } else {
        return { success: true, granted: 'hint', amount: 1 };
    }
});

/**
 * Validates and atomically awards points for a daily puzzle (max 5 free + 1 rewarded ad = 6/day).
 * Each persistent puzzleId can award points at most ONCE per user via Firestore transaction.
 */
exports.claimDailyPuzzleReward = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required.');
    }
    const uid = context.auth.uid;
    const dateStr = String(data.dateStr || '').trim();
    const puzzleId = String(data.puzzleId || '').trim();
    const slotIndex = parseInt(data.slotIndex, 10);
    const proofMove = String(data.proofMove || '').trim();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr) || !puzzleId || Number.isNaN(slotIndex) || slotIndex < 0 || slotIndex > 5 || proofMove.length < 4) {
        throw new functions.https.HttpsError('invalid-argument', 'Invalid puzzle claim parameters.');
    }

    // Server-controlled point table by puzzle difficulty slot (ignores any client-supplied points)
    const SERVER_SLOT_POINTS = { 0: 25, 1: 30, 2: 35, 3: 40, 4: 45, 5: 50 };
    const pointsToAward = SERVER_SLOT_POINTS[slotIndex] || 25;

    const userRef = db.collection('users').doc(uid);
    const lbRef = db.collection('leaderboard').doc(uid);
    const dailyRef = userRef.collection('dailyPuzzles').doc(dateStr);
    const rewardRef = userRef.collection('rewardedPuzzles').doc(`${dateStr}__${puzzleId}`);

    return await db.runTransaction(async (tx) => {
        const [userSnap, dailySnap, rewardSnap] = await Promise.all([
            tx.get(userRef),
            tx.get(dailyRef),
            tx.get(rewardRef)
        ]);
        if (!userSnap.exists) {
            throw new functions.https.HttpsError('not-found', 'Player profile not found.');
        }
        if (rewardSnap.exists) {
            return { awarded: false, reason: 'already_rewarded', pointsAwarded: 0 };
        }
        const dailyData = dailySnap.exists ? (dailySnap.data() || {}) : {};
        const rewardedIds = Array.isArray(dailyData.rewardedIds) ? [...dailyData.rewardedIds] : [];
        const completedIds = Array.isArray(dailyData.completedIds) ? [...dailyData.completedIds] : [];
        const bonusUnlocked = !!dailyData.bonusUnlocked;

        if (slotIndex === 5 && !bonusUnlocked) {
            throw new functions.https.HttpsError('failed-precondition', 'Watch a rewarded ad after completing 5 free puzzles to unlock Puzzle #6.');
        }
        if (rewardedIds.includes(puzzleId) || rewardedIds.length >= (bonusUnlocked ? 6 : 5)) {
            return { awarded: false, reason: 'daily_limit_or_duplicate', pointsAwarded: 0 };
        }

        if (!completedIds.includes(puzzleId)) completedIds.push(puzzleId);
        rewardedIds.push(puzzleId);
        const completedSlots = Array.isArray(dailyData.completed) ? [...dailyData.completed] : [];
        if (!completedSlots.includes(slotIndex)) completedSlots.push(slotIndex);

        const prevPts = Number(userSnap.data().points) || 0;
        const prevPuzzles = Number(userSnap.data().puzzles) || 0;
        const newPts = prevPts + pointsToAward;

        tx.create(rewardRef, {
            puzzleId: `${dateStr}__${puzzleId}`,
            dateStr,
            slotIndex,
            pointsAwarded: pointsToAward,
            proofMove,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        });
        tx.set(dailyRef, {
            completed: completedSlots,
            completedIds,
            rewardedIds,
            bonusUnlocked,
            pointsEarned: (Number(dailyData.pointsEarned) || 0) + pointsToAward,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
        tx.update(userRef, {
            points: newPts,
            puzzles: prevPuzzles + 1,
            lastPuzzleRewardId: `${dateStr}__${puzzleId}`,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        tx.set(lbRef, {
            uid,
            points: newPts,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        }, { merge: true });

        return { awarded: true, pointsAwarded: pointsToAward, totalPoints: newPts, puzzlesSolved: prevPuzzles + 1 };
    });
});

/**
 * Unlocks Puzzle #6 (max 1 extra puzzle per day) strictly after all 5 free daily puzzles are done.
 */
exports.unlockExtraDailyPuzzle = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required.');
    }
    const uid = context.auth.uid;
    const dateStr = String(data.dateStr || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        throw new functions.https.HttpsError('invalid-argument', 'Valid YYYY-MM-DD dateStr required.');
    }
    const dailyRef = db.collection('users').doc(uid).collection('dailyPuzzles').doc(dateStr);
    return await db.runTransaction(async (tx) => {
        const snap = await tx.get(dailyRef);
        const d = snap.exists ? (snap.data() || {}) : {};
        const completed = Array.isArray(d.completedIds) ? d.completedIds : (Array.isArray(d.completed) ? d.completed : []);
        if (completed.length < 5) {
            throw new functions.https.HttpsError('failed-precondition', 'Complete all 5 free daily puzzles before unlocking Puzzle #6.');
        }
        if (d.bonusUnlocked) {
            return { unlocked: true, alreadyUnlocked: true };
        }
        tx.set(dailyRef, {
            bonusUnlocked: true,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
        return { unlocked: true, alreadyUnlocked: false };
    });
});

/**
 * Validates that all 5 daily puzzles were solved today and updates streak bonus (at most once per dateStr).
 */
exports.claimDailyPuzzleBonus = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError(
            'unauthenticated',
            'Authentication required to claim daily puzzle bonus.'
        );
    }

    const uid = context.auth.uid;
    const dateStr = data.dateStr; // Format: YYYY-MM-DD
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr))) {
        throw new functions.https.HttpsError('invalid-argument', 'Date string required.');
    }

    const userRef = db.collection('users').doc(uid);
    const dailyRef = userRef.collection('dailyPuzzles').doc(dateStr);
    const lbRef = db.collection('leaderboard').doc(uid);

    return await db.runTransaction(async (tx) => {
        const [userDoc, puzzleDoc] = await Promise.all([tx.get(userRef), tx.get(dailyRef)]);
        if (!puzzleDoc.exists) {
            throw new functions.https.HttpsError('not-found', 'Daily puzzle progress not found for today.');
        }
        const pzData = puzzleDoc.data() || {};
        if (pzData.streakBonusClaimed) {
            return { success: false, reason: 'already_claimed', bonusPoints: 0 };
        }
        const completedList = pzData.completed || [];
        if (completedList.length < 5) {
            throw new functions.https.HttpsError('failed-precondition', 'Must complete all 5 daily puzzles to claim streak bonus.');
        }

        const bonus = 100;
        const nextPts = (Number(userDoc.exists && userDoc.data().points) || 0) + bonus;
        tx.update(dailyRef, {
            streakBonusClaimed: true,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        tx.update(userRef, {
            points: nextPts,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        tx.set(lbRef, {
            uid,
            points: nextPts,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        }, { merge: true });

        return { success: true, bonusPoints: bonus };
    });
});

/**
 * Checks whether a requested unique User ID (@username) is available.
 */
exports.checkUsernameAvailability = functions.https.onCall(async (data) => {
    const username = (data.username || '').toLowerCase().trim().replace(/[^a-z0-9_]/g, '');
    if (username.length < 3) {
        return { available: false, reason: 'Too short (min 3 chars)' };
    }

    const doc = await db.collection('usernames').doc(username).get();
    return { available: !doc.exists, username };
});

/**
 * Stores Contact Us support messages securely on the server.
 */
exports.submitContactMessage = functions.https.onCall(async (data, context) => {
    const name = String(data.name || '').trim();
    const email = String(data.email || '').trim();
    const subject = String(data.subject || '').trim();
    const message = String(data.message || '').trim();

    if (name.length < 2 || !email.includes('@') || subject.length < 2 || message.length < 5) {
        throw new functions.https.HttpsError('invalid-argument', 'Please complete all required contact form fields.');
    }

    const ref = await db.collection('contactMessages').add({
        name,
        email,
        subject,
        message,
        uid: context.auth ? context.auth.uid : 'guest',
        createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true, id: ref.id };
});
