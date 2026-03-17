const Receptionist = {
    selectedDate: null,

    async renderDashboard() {
        if (!Auth.protect(['receptionist'])) return;

        const contentEl = document.getElementById('content');
        const urlParams = new URLSearchParams(window.location.search);
        this.selectedDate = urlParams.get('date') || UI.getTodayDate();

        contentEl.innerHTML = `
            <h1>Daily Queue Management</h1>
            
            <div class="date-selector">
                <label for="queueDate">Select Date:</label>
                <input type="date" id="queueDate" value="${this.selectedDate}">
            </div>
            
            <div id="queueContent">
                <div class="loading">Loading...</div>
            </div>
        `;

        document.getElementById('queueDate').addEventListener('change', (e) => {
            this.selectedDate = e.target.value;
            this.loadQueue();
        });

        await this.loadQueue();
    },

    async loadQueue() {
        const queueContent = document.getElementById('queueContent');

        try {
            const queue = await ApiService.getDailyQueue(this.selectedDate);

            if (!queue || queue.length === 0) {
                queueContent.innerHTML = `
                    <div class="empty-state">
                        <p>No appointments in queue for this date.</p>
                    </div>
                `;
                return;
            }

            queueContent.innerHTML = `
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Token #</th>
                                <th>Patient Name</th>
                                <th>Phone</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${queue.map(item => `
                                <tr>
                                    <td><strong>#${item.tokenNumber}</strong></td>
                                    <td>${item.appointment?.patient?.name || 'N/A'}</td>
                                    <td>${item.appointment?.patient?.phone || 'N/A'}</td>
                                    <td>${UI.badge(item.status)}</td>
                                    <td>
                                        ${this.getActionButtons(item)}
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        } catch (error) {
            queueContent.innerHTML = `<div class="alert alert-error">Could not load queue: ${error.message}</div>`;
        }
    },

    getActionButtons(item) {
        if (item.status === 'waiting') {
            return `
                <button onclick="Receptionist.updateStatus(${item.id}, 'in-progress')" class="btn btn-sm btn-primary">
                    Call In
                </button>
                <button onclick="Receptionist.updateStatus(${item.id}, 'skipped')" class="btn btn-sm btn-warning">
                    Skip
                </button>
            `;
        } else if (item.status === 'in-progress' || item.status === 'in_progress') {
            return `
                <button onclick="Receptionist.updateStatus(${item.id}, 'done')" class="btn btn-sm btn-success">
                    Complete
                </button>
            `;
        }
        return '-';
    },

    async updateStatus(queueId, status) {
        if (!confirm(`Are you sure you want to mark this as ${status}?`)) {
            return;
        }

        try {
            await ApiService.updateQueueStatus(queueId, status);
            await this.loadQueue();
        } catch (error) {
            alert('Error: ' + error.message);
        }
    }
};

window.Receptionist = Receptionist;