const express = require('express');
const router = express.Router();
const { processRfidScan, addUser, getAllUsers, updateUser, deleteUser } = require('../services/attendanceService');

/**
 * POST /api/rfid-scan
 * Process RFID card scan
 */
router.post('/rfid-scan', async (req, res) => {
    try {
        const { rfid_uid } = req.body;

        if (!rfid_uid) {
            return res.status(400).json({
                success: false,
                message: 'rfid_uid is required'
            });
        }

        const result = await processRfidScan(rfid_uid);
        return res.status(result.status).json(result);

    } catch (error) {
        console.error('Error processing RFID scan:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
});

/**
 * POST /api/users
 * Add a new user
 */
router.post('/users', async (req, res) => {
    try {
        const { name, rfid, department } = req.body;

        if (!name || !rfid || !department) {
            return res.status(400).json({
                success: false,
                message: 'name, rfid, and department are required'
            });
        }

        const result = await addUser({ name, rfid, department });
        return res.status(result.status).json(result);

    } catch (error) {
        console.error('Error adding user:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
});

/**
 * GET /api/users
 * Get all users
 */
router.get('/users', async (req, res) => {
    try {
        const users = await getAllUsers();
        return res.status(200).json({
            success: true,
            data: users
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
});

/**
 * PUT /api/users/:id
 * Update a user
 */
router.put('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, rfid, department } = req.body;

        const result = await updateUser(id, { name, rfid, department });
        return res.status(result.status).json(result);

    } catch (error) {
        console.error('Error updating user:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
});

/**
 * DELETE /api/users/:id
 * Delete a user
 */
router.delete('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await deleteUser(id);
        return res.status(result.status).json(result);

    } catch (error) {
        console.error('Error deleting user:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
});

module.exports = router;

