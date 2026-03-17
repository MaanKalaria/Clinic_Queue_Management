const Auth = {
    isLoggedIn() {
        return !!ApiService.getToken() && !!ApiService.getUser();
    },

    hasRole(roles) {
        const user = ApiService.getUser();
        if (!user) return false;
        return roles.includes(user.role);
    },

    redirectToDashboard() {
        const user = ApiService.getUser();
        if (!user) {
            window.location.href = '/login.html';
            return;
        }

        switch (user.role) {
            case 'patient':
                window.location.href = '/patient/dashboard.html';
                break;
            case 'doctor':
                window.location.href = '/doctor/dashboard.html';
                break;
            case 'receptionist':
                window.location.href = '/receptionist/dashboard.html';
                break;
            case 'admin':
                window.location.href = '/admin/dashboard.html';
                break;
            default:
                window.location.href = '/login.html';
        }
    },

    protect(allowedRoles = null) {
        if (!this.isLoggedIn()) {
            window.location.href = '/login.html';
            return false;
        }

        if (allowedRoles && !this.hasRole(allowedRoles)) {
            alert('Access denied');
            this.redirectToDashboard();
            return false;
        }

        return true;
    },

    async handleLogin(email, password) {
        try {
            await ApiService.login(email, password);
            this.redirectToDashboard();
        } catch (error) {
            throw error;
        }
    },

    logout() {
        ApiService.logout();
    }
};

window.Auth = Auth;