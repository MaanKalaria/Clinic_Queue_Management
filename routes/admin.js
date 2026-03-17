const express = require('express');
const router = express.Router();
const apiService = require('../services/apiService');
const { isRole } = require('../middleware/auth');

// Admin dashboard
router.get('/dashboard', isRole(['admin']), async (req, res) => {
    try {
        const clinic = await apiService.getClinicInfo(req.session.token);
        res.render('admin/dashboard', { user: req.session.user, clinic});
    } catch (error) {
        res.render('admin/dashboard', { user: req.session.user, clinic: null, error: 'Could not load clinic info' });
    }
});

// Users list
router.get('/users', isRole(['admin']), async (req, res) => {
    try {
        const users = await apiService.getUsers(req.session.token);
        res.render('admin/users', { user: req.session.user, users });
    } catch (error) {
        res.render('admin/users', { user: req.session.user, users: [], error: 'Could not load users' });
    }
});

// Create user page
router.get('/create-user', isRole(['admin']), (req, res) => {
    res.render('admin/create-user', { user: req.session.user, success: null, error: null });
});

// Create user POST
router.post('/create-user', isRole(['admin']), async (req, res) => {
    try {
        const { name, email, password, role, phone } = req.body;
        await apiService.createUser(req.session.token, { name, email, password, role, phone });
        
        res.render('admin/create-user', { user: req.session.user, success: 'User created successfully!', error: null });
    } catch (error) {
        res.render('admin/create-user', { user: req.session.user, success: null, error: error.response?.data?.error || 'Failed to create user' });
    }
});

module.exports = router;