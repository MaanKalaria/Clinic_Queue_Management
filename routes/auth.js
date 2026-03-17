const express = require('express');
const router = express.Router();
const apiService = require('../services/apiService');

router.get('/login', (req, res) => {
    if (req.session.user) {
        return res.redirect('/dashboard');
    }
    res.render('login', { error: null });
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const data = await apiService.login(email, password);
        
        req.session.token = data.token;
        req.session.user = data.user;
        
        res.redirect('/dashboard');
    } catch (error) {
        console.error('Login error:', error.response?.data || error.message);
        res.render('login', { 
            error: error.response?.data?.error || 'Login failed. Please try again.' 
        });
    }
});

router.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

router.get('/dashboard', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    
    const role = req.session.user.role;
    switch(role) {
        case 'patient':
            return res.redirect('/patient/dashboard');
        case 'doctor':
            return res.redirect('/doctor/dashboard');
        case 'receptionist':
            return res.redirect('/receptionist/dashboard');
        case 'admin':
            return res.redirect('/admin/dashboard');
        default:
            return res.redirect('/login');
    }
});

module.exports = router;