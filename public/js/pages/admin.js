const Admin = {
    async renderDashboard() {
        if (!Auth.protect(['admin'])) return;

        const contentEl = document.getElementById('content');
        UI.showLoading('content');

        try {
            const clinic = await ApiService.getClinicInfo();

            contentEl.innerHTML = `
                <h1>Admin Dashboard</h1>
                
                <div class="clinic-info">
                    <h2>Clinic Information</h2>
                    <div class="details-grid">
                        <div class="detail-item">
                            <strong>Clinic Name:</strong>
                            <span>${clinic.name || 'N/A'}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Clinic Code:</strong>
                            <span>${clinic.code || 'N/A'}</span>
                        </div>
                        ${clinic.counts ? `
                            <div class="detail-item">
                                <strong>Total Patients:</strong>
                                <span>${clinic.counts.patients || 0}</span>
                            </div>
                            <div class="detail-item">
                                <strong>Total Doctors:</strong>
                                <span>${clinic.counts.doctors || 0}</span>
                            </div>
                            <div class="detail-item">
                                <strong>Total Receptionists:</strong>
                                <span>${clinic.counts.receptionists || 0}</span>
                            </div>
                            <div class="detail-item">
                                <strong>Total Appointments:</strong>
                                <span>${clinic.counts.appointments || 0}</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
                
                <div class="dashboard-cards">
                    <div class="card">
                        <h3>👥 Manage Users</h3>
                        <p>View all users in your clinic</p>
                        <a href="/admin/users.html" class="btn btn-primary">View Users</a>
                    </div>
                    
                    <div class="card">
                        <h3> Create User</h3>
                        <p>Add new doctors, receptionists, or patients</p>
                        <a href="/admin/create-user.html" class="btn btn-secondary">Create User</a>
                    </div>
                </div>
            `;
        } catch (error) {
            console.error('Error fetching clinic info:', error);
            contentEl.innerHTML = `<p class="error">Failed to load clinic information. Please try again later.</p>`;
        }
    },

    async renderUsers() {
        if (!Auth.protect(['admin'])) return;

        const contentEl = document.getElementById('content');
        UI.showLoading('content');

        try {
            const users = await ApiService.getUsers();

            if (!users || users.length === 0) {
                contentEl.innerHTML = `
                    <h1>Users</h1>
                    <div class="empty-state">
                        <p>No users found.</p>
                        <a href="/admin/create-user.html" class="btn btn-primary">Create First User</a>
                    </div>
                `;
                return;
            }

            contentEl.innerHTML = `
                <h1>Users</h1>
                <div style="margin-bottom:1rem">
                    <a href="/admin/create-user.html" class="btn btn-primary">Create User</a>
                </div>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${users.map(u => `
                                <tr>
                                    <td>${u.id}</td>
                                    <td>${Utils.escapeHtml(u.name)}</td>
                                    <td>${Utils.escapeHtml(u.email)}</td>
                                    <td>${UI.badge(u.role)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        } catch (error) {
            UI.showError('content', 'Could not load users: ' + error.message);
        }
    },

    renderCreateUser() {
        if (!Auth.protect(['admin'])) return;

        const contentEl = document.getElementById('content');

        contentEl.innerHTML = `
            <h1>Create User</h1>
            <div id="alertContainer"></div>
            <div class="form-container">
                <form id="createUserForm">
                    <div class="form-group">
                        <label for="name">Full Name</label>
                        <input type="text" id="name" required placeholder="Enter full name">
                    </div>
                    <div class="form-group">
                        <label for="email">Email</label>
                        <input type="email" id="email" required placeholder="Enter email">
                    </div>
                    <div class="form-group">
                        <label for="password">Password</label>
                        <input type="password" id="password" required placeholder="Enter password">
                    </div>
                    <div class="form-group">
                        <label for="role">Role</label>
                        <select id="role" required>
                            <option value="">Select a role</option>
                            <option value="patient">Patient</option>
                            <option value="doctor">Doctor</option>
                            <option value="receptionist">Receptionist</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="phone">Phone (optional)</label>
                        <input type="text" id="phone" placeholder="Enter phone number">
                    </div>
                    <button type="submit" class="btn btn-primary">Create User</button>
                    <a href="/admin/users.html" class="btn btn-secondary">Cancel</a>
                </form>
            </div>
        `;

        document.getElementById('createUserForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const alertContainer = document.getElementById('alertContainer');
            const userData = {
                name:     document.getElementById('name').value,
                email:    document.getElementById('email').value,
                password: document.getElementById('password').value,
                role:     document.getElementById('role').value,
                phone:    document.getElementById('phone').value || undefined
            };

            try {
                await ApiService.createUser(userData);
                alertContainer.innerHTML = '<div class="alert alert-success">User created successfully!</div>';
                document.getElementById('createUserForm').reset();
            } catch (error) {
                alertContainer.innerHTML = `<div class="alert alert-error">${error.message}</div>`;
            }
        });
    }
};

window.Admin = Admin;
