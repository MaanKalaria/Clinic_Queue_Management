const express = require('express');
const router = express.Router();
const apiService = require('../services/apiService');
const { isRole } = require('../middleware/auth');

router.get('/dashboard', isRole(['doctor']), async (req, res) => {
    try {
        const queue = await apiService.getTodayQueue(req.session.token);
        res.render('doctor/dashboard', { 
            user: req.session.user,
            queue 
        });
    } catch (error) {
        res.render('doctor/dashboard', { 
            user: req.session.user,
            queue: [],
            error: 'Could not load queue' 
        });
    }
});

router.post('/prescription/:appointmentId', isRole(['doctor']), async (req, res) => {
    try {
        const { appointmentId } = req.params;
        const { medicines, notes } = req.body;
        
        const medicinesList = JSON.parse(medicines);
        
        await apiService.addPrescription(req.session.token, appointmentId, medicinesList, notes);
        res.json({ success: true });
    } catch (error) {
        res.status(400).json({ 
            success: false, 
            error: error.response?.data?.error || 'Failed to add prescription' 
        });
    }
});

router.post('/report/:appointmentId', isRole(['doctor']), async (req, res) => {
    try {
        const { appointmentId } = req.params;
        const { diagnosis, testRecommended, remarks } = req.body;
        
        await apiService.addReport(req.session.token, appointmentId, diagnosis, testRecommended, remarks);
        res.json({ success: true });
    } catch (error) {
        res.status(400).json({ 
            success: false, 
            error: error.response?.data?.error || 'Failed to add report' 
        });
    }
});

module.exports = router;