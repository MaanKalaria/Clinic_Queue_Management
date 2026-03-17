const axios = require('axios');
const config = require('../config/api');

class ApiService {
    constructor() {
        this.baseURL = config.API_BASE_URL;
    }

    createClient(token = null) {
        const headers = {};
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        return axios.create({
            baseURL: this.baseURL,
            headers
        });
    }

    // Auth
    async login(email, password) {
        const client = this.createClient();
        const response = await client.post('/auth/login', { email, password });
        return response.data;
    }

    async healthCheck() {
        const client = this.createClient();
        const response = await client.get('/health');
        return response.data;
    }

    // Patient APIs
    async bookAppointment(token, appointmentDate, timeSlot) {
        const client = this.createClient(token);
        const response = await client.post('/appointments', { appointmentDate, timeSlot });
        return response.data;
    }

    async getMyAppointments(token) {
        const client = this.createClient(token);
        const response = await client.get('/appointments/my');
        return response.data;
    }

    async getAppointmentDetails(token, id) {
        const client = this.createClient(token);
        const response = await client.get(`/appointments/${id}`);
        return response.data;
    }

    async getMyPrescriptions(token) {
        const client = this.createClient(token);
        const response = await client.get('/prescriptions/my');
        return response.data;
    }

    async getMyReports(token) {
        const client = this.createClient(token);
        const response = await client.get('/reports/my');
        return response.data;
    }

    // Receptionist APIs
    async getDailyQueue(token, date) {
        const client = this.createClient(token);
        const response = await client.get(`/queue?date=${date}`);
        return response.data;
    }

    async updateQueueStatus(token, id, status) {
        const client = this.createClient(token);
        const response = await client.patch(`/queue/${id}`, { status });
        return response.data;
    }

    // Doctor APIs
    async getTodayQueue(token) {
        const client = this.createClient(token);
        const response = await client.get('/doctor/queue');
        return response.data;
    }

    async addPrescription(token, appointmentId, medicines, notes) {
        const client = this.createClient(token);
        const response = await client.post(`/prescriptions/${appointmentId}`, { medicines, notes });
        return response.data;
    }

    async addReport(token, appointmentId, diagnosis, testRecommended, remarks) {
        const client = this.createClient(token);
        const response = await client.post(`/reports/${appointmentId}`, { 
            diagnosis, 
            testRecommended, 
            remarks 
        });
        return response.data;
    }

    // Admin APIs
    async getClinicInfo(token) {
        const client = this.createClient(token);
        const response = await client.get('/admin/clinic');
        return response.data;
    }

    async getUsers(token) {
        const client = this.createClient(token);
        const response = await client.get('/admin/users');
        return response.data;
    }

    async createUser(token, userData) {
        const client = this.createClient(token);
        const response = await client.post('/admin/users', userData);
        return response.data;
    }
}

module.exports = new ApiService();
