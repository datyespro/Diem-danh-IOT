import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

// Firebase configuration from your project
const firebaseConfig = {
    apiKey: "AIzaSyCisME52N-vDEmMzI_pE8PNrLFK71D1tRA",
    authDomain: "anhrfid.firebaseapp.com",
    projectId: "anhrfid",
    storageBucket: "anhrfid.firebasestorage.app",
    messagingSenderId: "184352408568",
    appId: "1:184352408568:web:51b3ed864f2f50b8de0c0d",
    measurementId: "G-QE5KVHDG30",
    databaseURL: "https://anhrfid-default-rtdb.asia-southeast1.firebasedatabase.app"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

export { database };
export default app;
