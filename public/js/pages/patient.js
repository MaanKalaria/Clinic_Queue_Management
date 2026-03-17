const Patient = {
    async renderDashboard() {
        if (!Auth.protect(['patient'])) return;

        const user = ApiService.getUser();
        const contentEl = document.getElementById('content');
        
        try {
            const appointments = await ApiService.getMyAppointments();
            
            let appointmentsTable = '';
            if (appointments && appointments.length > 0) {
                appointmentsTable = `
                    <h2>Recent Appointments</h2>
                    <div class="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Time Slot</th>
                                    <th>Status</th>
                                    <th>Token</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${appointments.slice(0, 5).map(apt => `
                                    <tr>
                                        <td>${UI.formatDate(apt.appointmentDate)}</td>
                                        <td>${apt.timeSlot}</td>
                                        <td>${UI.badge(apt.status)}</td>
                                        <td>${apt.queueEntry ? '#' + apt.queueEntry.tokenNumber : '-'}</td>
                                        <td>
                                            <a href="/patient/appointment-details.html?id=${apt.id}" class="btn btn-sm">View</a>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                `;
            }

            contentEl.innerHTML = `
                <h1>Welcome, ${user.name}!</h1>
                
                <div class="dashboard-cards">
                    <div class="card">
                        <h3> Book Appointment </h3>
                        <p> Schedule your next clinic visit </p>
                        <a href="/patient/book-appointment.html" class="btn btn-primary">Book Now</a>
                    </div>
                    
                    <div class="card">
                        <h3> My Appointments</h3>
                        <p> View all your appointments </p>
                        <a href="/patient/appointments.html" class="btn btn-secondary">View Appointments</a>
                    </div>
                </div>
                
                ${appointmentsTable}
            `;
        } catch (error) {
            contentEl.innerHTML = `
                <h1>Welcome, ${user.name}!</h1>
                <div class="alert alert-error">Could not load appointments: ${error.message}</div>
                
                <div class="dashboard-cards">
                    <div class="card">
                        <h3> Book Appointment</h3>
                        <p>Schedule your next clinic visit</p>
                        <a href="/patient/book-appointment.html" class="btn btn-primary">Book Now</a>
                    </div>
                </div>
            `;
        }
    },

    renderBookAppointment() {
        if (!Auth.protect(['patient'])) return;

        const contentEl = document.getElementById('content');
        const today = UI.getTodayDate();

        contentEl.innerHTML = `
            <h1>Book Appointment</h1>
            
            <div id="alertContainer"></div>
            
            <div class="form-container">
                <form id="bookAppointmentForm">
                    <div class="form-group">
                        <label for="appointmentDate">Appointment Date:</label>
                        <input type="date" id="appointmentDate" name="appointmentDate" required min="${today}">
                    </div>
                    
                    <div class="form-group">
                        <label for="timeSlot">Time Slot:</label>
                        <select id="timeSlot" name="timeSlot" required>
                            <option value="">Select a time slot</option>
                            <option value="09:00-09:15">09:00 - 09:15</option>
                            <option value="09:15-09:30">09:15 - 09:30</option>
                            <option value="09:30-09:45">09:30 - 09:45</option>
                            <option value="09:45-10:00">09:45 - 10:00</option>
                            <option value="10:00-10:15">10:00 - 10:15</option>
                            <option value="10:15-10:30">10:15 - 10:30</option>
                            <option value="10:30-10:45">10:30 - 10:45</option>
                            <option value="10:45-11:00">10:45 - 11:00</option>
                            <option value="11:00-11:15">11:00 - 11:15</option>
                            <option value="11:15-11:30">11:15 - 11:30</option>
                            <option value="14:00-14:15">14:00 - 14:15</option>
                            <option value="14:15-14:30">14:15 - 14:30</option>
                            <option value="14:30-14:45">14:30 - 14:45</option>
                            <option value="14:45-15:00">14:45 - 15:00</option>
                            <option value="15:00-15:15">15:00 - 15:15</option>
                            <option value="15:15-15:30">15:15 - 15:30</option>
                            <option value="15:30-15:45">15:30 - 15:45</option>
                            <option value="15:45-16:00">15:45 - 16:00</option>
                            <option value="16:00-16:15">16:00 - 16:15</option>
                            <option value="16:15-16:30">16:15 - 16:30</option>
                        </select>
                    </div>
                    
                    <button type="submit" class="btn btn-primary">Book Appointment</button>
                    <a href="/patient/dashboard.html" class="btn btn-secondary">Cancel</a>
                </form>
            </div>
        `;

        document.getElementById('bookAppointmentForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const appointmentDate = document.getElementById('appointmentDate').value;
            const timeSlot = document.getElementById('timeSlot').value;
            const alertContainer = document.getElementById('alertContainer');

            try {
                await ApiService.bookAppointment(appointmentDate, timeSlot);
                alertContainer.innerHTML = '<div class="alert alert-success">Appointment booked successfully!</div>';
                document.getElementById('bookAppointmentForm').reset();
            } catch (error) {
                alertContainer.innerHTML = `<div class="alert alert-error">${error.message}</div>`;
            }
        });
    },

    async renderAppointments() {
        if (!Auth.protect(['patient'])) return;

        const contentEl = document.getElementById('content');
        UI.showLoading('content');

        try {
            const appointments = await ApiService.getMyAppointments();

            if (!appointments || appointments.length === 0) {
                contentEl.innerHTML = `
                    <h1>My Appointments</h1>
                    <div class="empty-state">
                        <p>You don't have any appointments yet.</p>
                        <a href="/patient/book-appointment.html" class="btn btn-primary">Book Your First Appointment</a>
                    </div>
                `;
                return;
            }

            contentEl.innerHTML = `
                <h1>My Appointments</h1>
                
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Date</th>
                                <th>Time Slot</th>
                                <th>Status</th>
                                <th>Queue Status</th>
                                <th>Token #</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${appointments.map(apt => `
                                <tr>
                                    <td>${apt.id}</td>
                                    <td>${UI.formatDate(apt.appointmentDate)}</td>
                                    <td>${apt.timeSlot}</td>
                                    <td>${UI.badge(apt.status)}</td>
                                    <td>${apt.queueEntry ? UI.badge(apt.queueEntry.status) : '-'}</td>
                                    <td>${apt.queueEntry ? '<strong>#' + apt.queueEntry.tokenNumber + '</strong>' : '-'}</td>
                                    <td>
                                        <a href="/patient/appointment-details.html?id=${apt.id}" class="btn btn-sm">View Details</a>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        } catch (error) {
            UI.showError('content', 'Could not load appointments: ' + error.message);
        }
    },

    async renderAppointmentDetails() {
        if (!Auth.protect(['patient'])) return;

        const contentEl = document.getElementById('content');
        const urlParams = new URLSearchParams(window.location.search);
        const appointmentId = urlParams.get('id');

        if (!appointmentId) {
            window.location.href = '/patient/appointments.html';
            return;
        }

        UI.showLoading('content');

        try {
            const appointment = await ApiService.getAppointmentDetails(appointmentId);

            let prescriptionHtml = '';
            if (appointment.prescription) {
                prescriptionHtml = `
                    <div class="details-card">
                        <h2> Prescription </h2>
                        <div class="prescription-details">
                            <h3>Medicines:</h3>
                            <ul class="medicine-list">
                                ${appointment.prescription.medicines.map(med => `
                                    <li>
                                        <strong>${med.name}</strong> - 
                                        ${med.dosage} - 
                                        ${med.duration}
                                    </li>
                                `).join('')}
                            </ul>
                            ${appointment.prescription.notes ? `
                                <div class="notes">
                                    <strong>Notes:</strong>
                                    <p>${appointment.prescription.notes}</p>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `;
            }

            let reportHtml = '';
            if (appointment.report) {
                reportHtml = `
                    <div class="details-card">
                        <h2>Medical Report</h2>
                        <div class="report-details">
                            <div class="detail-item">
                                <strong>Diagnosis:</strong>
                                <p>${appointment.report.diagnosis}</p>
                            </div>
                            ${appointment.report.testRecommended ? `
                                <div class="detail-item">
                                    <strong>Tests Recommended:</strong>
                                    <p>${appointment.report.testRecommended}</p>
                                </div>
                            ` : ''}
                            ${appointment.report.remarks ? `
                                <div class="detail-item">
                                    <strong>Remarks:</strong>
                                    <p>${appointment.report.remarks}</p>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `;
            }

            let infoMessage = '';
            if (!appointment.prescription && !appointment.report && appointment.queueEntry && appointment.queueEntry.status === 'waiting') {
                infoMessage = `
                    <div class="info-message">
                        <p> Your appointment is in the queue. Prescription and report will be available after consultation.</p>
                    </div>
                `;
            }

            contentEl.innerHTML = `
                <h1>Appointment Details</h1>
                
                <div class="details-card">
                    <h2>Appointment Information</h2>
                    <div class="details-grid">
                        <div class="detail-item">
                            <strong>Appointment ID:</strong>
                            <span>${appointment.id}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Date:</strong>
                            <span>${UI.formatDate(appointment.appointmentDate)}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Time Slot:</strong>
                            <span>${appointment.timeSlot}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Status:</strong>
                            ${UI.badge(appointment.status)}
                        </div>
                        ${appointment.queueEntry ? `
                            <div class="detail-item">
                                <strong>Token Number:</strong>
                                <span class="token-number">#${appointment.queueEntry.tokenNumber}</span>
                            </div>
                            <div class="detail-item">
                                <strong>Queue Status:</strong>
                                ${UI.badge(appointment.queueEntry.status)}
                            </div>
                        ` : ''}
                    </div>
                </div>
                
                ${prescriptionHtml}
                ${reportHtml}
                ${infoMessage}
                
                <a href="/patient/appointments.html" class="btn btn-secondary">Back to Appointments</a>
            `;
        } catch (error) {
            UI.showError('content', 'Could not load appointment details: ' + error.message);
        }
    }
};

window.Patient = Patient;