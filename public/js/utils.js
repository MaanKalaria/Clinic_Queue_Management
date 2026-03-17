const Utils = {
    formatDate(date) {
        if (!date) return '';
        const d = new Date(date);
        return d.toISOString().split('T')[0];
    },

    formatDisplayDate(date) {
        if (!date) return '';
        const d = new Date(date);
        return d.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    },

    getToday() {
        return this.formatDate(new Date());
    },

    showAlert(container, message, type = 'error') {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type}`;
        alertDiv.textContent = message;
        
        const existingAlerts = container.querySelectorAll('.alert');
        existingAlerts.forEach(alert => alert.remove());
        
        container.insertBefore(alertDiv, container.firstChild);
        
        setTimeout(() => {
            alertDiv.style.opacity = '0';
            setTimeout(() => alertDiv.remove(), 500);
        }, 5000);
    },

    showLoading(container) {
        container.innerHTML = '<div class="loading">Loading...</div>';
    },

    getBadgeClass(status) {
        const statusMap = {
            'queued': 'queued',
            'waiting': 'waiting',
            'in-progress': 'in-progress',
            'in_progress': 'in-progress',
            'done': 'done',
            'completed': 'done',
            'skipped': 'skipped',
            'cancelled': 'skipped',
            'patient': 'patient',
            'doctor': 'doctor',
            'receptionist': 'receptionist',
            'admin': 'admin'
        };
        return statusMap[status] || 'default';
    },

    createBadge(text) {
        return `<span class="badge badge-${this.getBadgeClass(text)}">${text}</span>`;
    },

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    getQueryParams() {
        const params = {};
        const searchParams = new URLSearchParams(window.location.search);
        for (const [key, value] of searchParams) {
            params[key] = value;
        }
        return params;
    }
};

window.Utils = Utils;

// UI adapter — used by page scripts (admin, doctor, patient, receptionist)
const UI = {
    showLoading(id) {
        const el = document.getElementById(id);
        if (el) el.innerHTML = '<div class="loading">Loading...</div>';
    },

    showError(id, message) {
        const el = document.getElementById(id);
        if (el) el.innerHTML = `<div class="alert alert-error">${message}</div>`;
    },

    badge(status) {
        return Utils.createBadge(status);
    },

    formatDate(date) {
        return Utils.formatDate(date);
    },

    getTodayDate() {
        return Utils.getToday();
    }
};

window.UI = UI;
