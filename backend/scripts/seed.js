/**
 * Seed script to populate Firebase with dummy user data
 * Run with: npm run seed
 */

require('dotenv').config();
const { initializeFirebase, getDatabase } = require('../src/config/firebase');

const dummyUsers = {
    'user_001': {
        rfid: 'A1B2C3D4',
        name: 'John Doe',
        department: 'IT'
    },
    'user_002': {
        rfid: 'E5F6G7H8',
        name: 'Jane Smith',
        department: 'HR'
    },
    'user_003': {
        rfid: 'I9J0K1L2',
        name: 'Bob Johnson',
        department: 'Finance'
    },
    'user_004': {
        rfid: 'M3N4O5P6',
        name: 'Alice Williams',
        department: 'Marketing'
    },
    'user_005': {
        rfid: 'Q7R8S9T0',
        name: 'Charlie Brown',
        department: 'IT'
    }
};

async function seedDatabase() {
    try {
        console.log('🌱 Starting database seeding...\n');

        initializeFirebase();
        const db = getDatabase();

        // Seed users
        const usersRef = db.ref('users');
        await usersRef.set(dummyUsers);
        console.log('✅ Users seeded successfully:');

        Object.entries(dummyUsers).forEach(([id, user]) => {
            console.log(`   - ${user.name} (${user.department}) - RFID: ${user.rfid}`);
        });

        console.log('\n🎉 Database seeding completed!');
        console.log('\n📋 You can now test with these RFID UIDs in Postman:');
        Object.values(dummyUsers).forEach(user => {
            console.log(`   { "rfid_uid": "${user.rfid}" } → ${user.name}`);
        });

        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error.message);
        process.exit(1);
    }
}

seedDatabase();
