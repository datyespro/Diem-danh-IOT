const admin = require('firebase-admin');
const path = require('path');
require('dotenv').config();

let db;

function initializeFirebase() {
    try {
        // Check if already initialized
        if (admin.apps.length > 0) {
            db = admin.database();
            return db;
        }

        // Option 1: Using service account file
        if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
            // Resolve path relative to the backend root directory
            const serviceAccountPath = path.resolve(__dirname, '../../', process.env.FIREBASE_SERVICE_ACCOUNT_PATH);
            const serviceAccount = require(serviceAccountPath);
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                databaseURL: process.env.FIREBASE_DATABASE_URL
            });
        }
        // Option 2: Using inline credentials
        else if (process.env.FIREBASE_PRIVATE_KEY) {
            admin.initializeApp({
                credential: admin.credential.cert({
                    projectId: process.env.FIREBASE_PROJECT_ID,
                    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
                }),
                databaseURL: process.env.FIREBASE_DATABASE_URL
            });
        }
        else {
            throw new Error('Firebase credentials not configured. Please set up .env file.');
        }

        db = admin.database();
        console.log('✅ Firebase Admin SDK initialized successfully');
        return db;
    } catch (error) {
        console.error('❌ Firebase initialization error:', error.message);
        throw error;
    }
}

function getDatabase() {
    if (!db) {
        initializeFirebase();
    }
    return db;
}

module.exports = { initializeFirebase, getDatabase };
