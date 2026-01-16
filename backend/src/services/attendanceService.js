const { getDatabase } = require('../config/firebase');
require('dotenv').config();

// Configuration
const SPAM_PREVENTION_MS = (parseInt(process.env.SPAM_PREVENTION_MINUTES) || 5) * 60 * 1000;
const CHECK_IN_DEADLINE = process.env.CHECK_IN_DEADLINE || '08:30:00';

/**
 * Get current date in YYYY-MM-DD format
 */
function getCurrentDate() {
    const now = new Date();
    return now.toISOString().split('T')[0];
}

/**
 * Get current time in HH:MM:SS format
 */
function getCurrentTime() {
    const now = new Date();
    return now.toTimeString().split(' ')[0];
}

/**
 * Determine if check-in is on time or late
 */
function determineStatus(checkInTime) {
    return checkInTime <= CHECK_IN_DEADLINE ? 'OnTime' : 'Late';
}

/**
 * Find user by RFID UID
 */
async function findUserByRfid(rfidUid) {
    const db = getDatabase();
    const usersRef = db.ref('users');
    const snapshot = await usersRef.once('value');
    const users = snapshot.val();

    if (!users) return null;

    for (const [userId, userData] of Object.entries(users)) {
        if (userData.rfid === rfidUid) {
            return { id: userId, ...userData };
        }
    }
    return null;
}

/**
 * Process RFID scan and handle attendance logic
 */
async function processRfidScan(rfidUid) {
    const db = getDatabase();

    // Step 1: Identify User
    const user = await findUserByRfid(rfidUid);
    if (!user) {
        return {
            success: false,
            status: 404,
            message: 'User not found',
            rfid: rfidUid
        };
    }

    // Step 2: Get current date and time
    const currentDate = getCurrentDate();
    const currentTime = getCurrentTime();
    const now = Date.now();

    // Step 3: Check existing attendance record
    const attendanceRef = db.ref(`attendance/${currentDate}/${user.id}`);
    const attendanceSnapshot = await attendanceRef.once('value');
    const existingRecord = attendanceSnapshot.val();

    // Scenario A: First check-in of the day
    if (!existingRecord) {
        const status = determineStatus(currentTime);
        const newRecord = {
            name: user.name,
            department: user.department,
            check_in: currentTime,
            check_out: '',
            status: status,
            last_scan_timestamp: now
        };

        await attendanceRef.set(newRecord);

        return {
            success: true,
            status: 200,
            message: `Check-in successful. Status: ${status}`,
            action: 'CHECK_IN',
            data: {
                user: user.name,
                department: user.department,
                time: currentTime,
                status: status
            }
        };
    }

    // Scenario B: Spam Prevention
    const timeSinceLastScan = now - existingRecord.last_scan_timestamp;
    if (timeSinceLastScan < SPAM_PREVENTION_MS) {
        const waitSeconds = Math.ceil((SPAM_PREVENTION_MS - timeSinceLastScan) / 1000);
        return {
            success: false,
            status: 429,
            message: `Please wait ${waitSeconds} seconds before scanning again`,
            action: 'SPAM_PREVENTED',
            data: {
                user: user.name,
                waitSeconds: waitSeconds
            }
        };
    }

    // Scenario C: Check-out (if check_out is empty)
    if (!existingRecord.check_out) {
        await attendanceRef.update({
            check_out: currentTime,
            last_scan_timestamp: now
        });

        return {
            success: true,
            status: 200,
            message: 'Check-out successful',
            action: 'CHECK_OUT',
            data: {
                user: user.name,
                department: user.department,
                check_in: existingRecord.check_in,
                check_out: currentTime
            }
        };
    }

    // Scenario D: Update check-out time
    await attendanceRef.update({
        check_out: currentTime,
        last_scan_timestamp: now
    });

    return {
        success: true,
        status: 200,
        message: 'Check-out time updated',
        action: 'UPDATE_CHECKOUT',
        data: {
            user: user.name,
            department: user.department,
            check_in: existingRecord.check_in,
            previous_check_out: existingRecord.check_out,
            new_check_out: currentTime
        }
    };
}

/**
 * Add a new user
 */
async function addUser(userData) {
    const db = getDatabase();
    const usersRef = db.ref('users');

    // Check if RFID already exists
    const existingUser = await findUserByRfid(userData.rfid);
    if (existingUser) {
        return {
            success: false,
            status: 409,
            message: 'RFID already registered to another user'
        };
    }

    // Generate new user ID
    const newUserRef = usersRef.push();
    await newUserRef.set({
        rfid: userData.rfid,
        name: userData.name,
        department: userData.department
    });

    return {
        success: true,
        status: 201,
        message: 'User created successfully',
        data: {
            id: newUserRef.key,
            ...userData
        }
    };
}

/**
 * Get all users
 */
async function getAllUsers() {
    const db = getDatabase();
    const usersRef = db.ref('users');
    const snapshot = await usersRef.once('value');
    const users = snapshot.val();

    if (!users) return [];

    return Object.entries(users).map(([id, data]) => ({
        id,
        ...data
    }));
}

/**
 * Update an existing user
 */
async function updateUser(userId, userData) {
    const db = getDatabase();
    const userRef = db.ref(`users/${userId}`);

    // Check if user exists
    const snapshot = await userRef.once('value');
    if (!snapshot.exists()) {
        return {
            success: false,
            status: 404,
            message: 'User not found'
        };
    }

    const currentData = snapshot.val();

    // Check if new RFID already exists (and belongs to different user)
    if (userData.rfid && userData.rfid !== currentData.rfid) {
        const existingUser = await findUserByRfid(userData.rfid);
        if (existingUser && existingUser.id !== userId) {
            return {
                success: false,
                status: 409,
                message: 'RFID already registered to another user'
            };
        }
    }

    // Update user
    await userRef.update({
        name: userData.name || currentData.name,
        rfid: userData.rfid || currentData.rfid,
        department: userData.department || currentData.department
    });

    return {
        success: true,
        status: 200,
        message: 'User updated successfully',
        data: {
            id: userId,
            name: userData.name || currentData.name,
            rfid: userData.rfid || currentData.rfid,
            department: userData.department || currentData.department
        }
    };
}

/**
 * Delete a user
 */
async function deleteUser(userId) {
    const db = getDatabase();
    const userRef = db.ref(`users/${userId}`);

    // Check if user exists
    const snapshot = await userRef.once('value');
    if (!snapshot.exists()) {
        return {
            success: false,
            status: 404,
            message: 'User not found'
        };
    }

    const userData = snapshot.val();

    // Delete user
    await userRef.remove();

    return {
        success: true,
        status: 200,
        message: 'User deleted successfully',
        data: {
            id: userId,
            name: userData.name
        }
    };
}

module.exports = {
    processRfidScan,
    addUser,
    getAllUsers,
    updateUser,
    deleteUser,
    findUserByRfid
};
