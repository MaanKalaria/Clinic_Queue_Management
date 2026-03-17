const API_BASE_URL = 'https://cmsback.sampaarsh.cloud';

const ApiService = {
    getToken() {
        return localStorage.getItem('token');
    },

    getUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },

    saveAuth(token, user) {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
    },

    clearAuth() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },

    async request(endpoint, options = {}) {
        const token = this.getToken();
        
        const config = {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        };

        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Request failed');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        this.saveAuth(data.token, data.user);
        return data;
    },

    logout() {
        this.clearAuth();
        window.location.href = '/login.html';
    },

    async healthCheck() {
        return this.request('/health');
    },

    async bookAppointment(appointmentDate, timeSlot) {
        return this.request('/appointments', {
            method: 'POST',
            body: JSON.stringify({ appointmentDate, timeSlot })
        });
    },

    async getMyAppointments() {
        return this.request('/appointments/my');
    },

    async getAppointmentDetails(id) {
        return this.request(`/appointments/${id}`);
    },

    async getMyPrescriptions() {
        return this.request('/prescriptions/my');
    },

    async getMyReports() {
        return this.request('/reports/my');
    },

    async getDailyQueue(date) {
        return this.request(`/queue?date=${date}`);
    },

    async updateQueueStatus(id, status) {
        return this.request(`/queue/${id}`, {
            method: 'PATCH',
            body: JSON.stringify({ status })
        });
    },

    async getTodayQueue() {
        return this.request('/doctor/queue');
    },

    async addPrescription(appointmentId, medicines, notes) {
        return this.request(`/prescriptions/${appointmentId}`, {
            method: 'POST',
            body: JSON.stringify({ medicines, notes })
        });
    },

    async addReport(appointmentId, diagnosis, testRecommended, remarks) {
        return this.request(`/reports/${appointmentId}`, {
            method: 'POST',
            body: JSON.stringify({ diagnosis, testRecommended, remarks })
        });
    },

    async getClinicInfo() {
        return this.request('/admin/clinic');
    },

    async getUsers() {
        return this.request('/admin/users');
    },

    async createUser(userData) {
        return this.request('/admin/users', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }
};
window.ApiService = ApiService;