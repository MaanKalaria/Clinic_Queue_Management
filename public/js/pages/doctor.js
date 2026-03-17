const Doctor = {
    async renderDashboard() {
        if (!Auth.protect(['doctor'])) return;

        const contentEl = document.getElementById('content');
        const user = ApiService.getUser();
        UI.showLoading('content');

        try {
            const queue = await ApiService.getTodayQueue();

            if (!queue || queue.length === 0) {
                contentEl.innerHTML = `
                    <h1>Today's Queue</h1>
                    <p class="subtitle">Date: ${UI.formatDate(new Date())}</p>
                    <div class="empty-state">
                        <p>No patients in queue for today.</p>
                    </div>
                `;
                return;
            }

            contentEl.innerHTML = `
                <h1>Today's Queue</h1>
                <p class="subtitle">Date: ${UI.formatDate(new Date())}</p>
                
                <div class="queue-container">
                    ${queue.map(item => `
                        <div class="queue-card" data-appointment-id="${item.appointmentId}">
                            <div class="queue-header">
                                <span class="token-badge">Token #${item.tokenNumber}</span>
                                ${UI.badge(item.status)}
                            </div>
                            
                            <div class="queue-body">
                                <h3>${item.patientName}</h3>
                                <p>Patient ID: ${item.patientId}</p>
                                <p>Appointment ID: ${item.appointmentId}</p>
                            </div>
                            
                            <div class="queue-actions">
                                <button onclick="Doctor.showPrescriptionModal(${item.appointmentId})" class="btn btn-sm btn-primary">
                                    Add Prescription
                                </button>
                                <button onclick="Doctor.showReportModal(${item.appointmentId})" class="btn btn-sm btn-secondary">
                                    Add Report
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <!-- Prescription Modal -->
                <div id="prescriptionModal" class="modal">
                    <div class="modal-content">
                        <span class="close" onclick="Doctor.closeModal('prescriptionModal')">&times;</span>
                        <h2>Add Prescription</h2>
                        <form id="prescriptionForm">
                            <input type="hidden" id="prescriptionAppointmentId">
                            
                            <div id="medicinesContainer">
                                <div class="medicine-entry">
                                    <h4>Medicine 1</h4>
                                    <div class="form-group">
                                        <label>Medicine Name:</label>
                                        <input type="text" class="medicine-name" required>
                                    </div>
                                    <div class="form-group">
                                        <label>Dosage:</label>
                                        <input type="text" class="medicine-dosage" required placeholder="e.g., 500mg">
                                    </div>
                                    <div class="form-group">
                                        <label>Duration:</label>
                                        <input type="text" class="medicine-duration" required placeholder="e.g., 5 days">
                                    </div>
                                </div>
                            </div>
                            
                            <button type="button" onclick="Doctor.addMedicineField()" class="btn btn-sm">Add Another Medicine</button>
                            
                            <div class="form-group">
                                <label>Notes:</label>
                                <textarea id="prescriptionNotes" rows="3"></textarea>
                            </div>
                            
                            <button type="submit" class="btn btn-primary">Submit Prescription</button>
                        </form>
                    </div>
                </div>

                <!-- Report Modal -->
                <div id="reportModal" class="modal">
                    <div class="modal-content">
                        <span class="close" onclick="Doctor.closeModal('reportModal')">&times;</span>
                        <h2>Add Medical Report</h2>
                        <form id="reportForm">
                            <input type="hidden" id="reportAppointmentId">
                            
                            <div class="form-group">
                                <label>Diagnosis:*</label>
                                <textarea id="diagnosis" required rows="3"></textarea>
                            </div>
                            
                            <div class="form-group">
                                <label>Tests Recommended:</label>
                                <input type="text" id="testRecommended">
                            </div>
                            
                            <div class="form-group">
                                <label>Remarks:</label>
                                <textarea id="remarks" rows="3"></textarea>
                            </div>
                            
                            <button type="submit" class="btn btn-primary">Submit Report</button>
                        </form>
                    </div>
                </div>
            `;

            this.attachEventListeners();
        } catch (error) {
            UI.showError('content', 'Could not load queue: ' + error.message);
        }
    },

    medicineCount: 1,

    addMedicineField() {
        this.medicineCount++;
        const container = document.getElementById('medicinesContainer');
        const div = document.createElement('div');
        div.className = 'medicine-entry';
        div.innerHTML = `
            <h4>Medicine ${this.medicineCount}</h4>
            <div class="form-group">
                <label>Medicine Name:</label>
                <input type="text" class="medicine-name" required>
            </div>
            <div class="form-group">
                <label>Dosage:</label>
                <input type="text" class="medicine-dosage" required placeholder="e.g., 500mg">
            </div>
            <div class="form-group">
                <label>Duration:</label>
                <input type="text" class="medicine-duration" required placeholder="e.g., 5 days">
            </div>
        `;
        container.appendChild(div);
    },

    showPrescriptionModal(appointmentId) {
        document.getElementById('prescriptionAppointmentId').value = appointmentId;
        document.getElementById('prescriptionModal').style.display = 'block';
    },

    showReportModal(appointmentId) {
        document.getElementById('reportAppointmentId').value = appointmentId;
        document.getElementById('reportModal').style.display = 'block';
    },

    closeModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    },

    attachEventListeners() {
        const prescriptionForm = document.getElementById('prescriptionForm');
        if (prescriptionForm) {
            prescriptionForm.addEventListener('submit', async (e) => {
                e.preventDefault();

                const appointmentId = document.getElementById('prescriptionAppointmentId').value;
                const notes = document.getElementById('prescriptionNotes').value;

                const medicineEntries = document.querySelectorAll('.medicine-entry');
                const medicines = [];

                medicineEntries.forEach(entry => {
                    const name = entry.querySelector('.medicine-name').value;
                    const dosage = entry.querySelector('.medicine-dosage').value;
                    const duration = entry.querySelector('.medicine-duration').value;

                    if (name && dosage && duration) {
                        medicines.push({ name, dosage, duration });
                    }
                });

                if (medicines.length === 0) {
                    alert('Please add at least one medicine');
                    return;
                }

                try {
                    await ApiService.addPrescription(appointmentId, medicines, notes);
                    alert('Prescription added successfully!');
                    this.closeModal('prescriptionModal');
                    location.reload();
                } catch (error) {
                    alert('Error: ' + error.message);
                }
            });
        }

        const reportForm = document.getElementById('reportForm');
        if (reportForm) {
            reportForm.addEventListener('submit', async (e) => {
                e.preventDefault();

                const appointmentId = document.getElementById('reportAppointmentId').value;
                const diagnosis = document.getElementById('diagnosis').value;
                const testRecommended = document.getElementById('testRecommended').value;
                const remarks = document.getElementById('remarks').value;

                try {
                    await ApiService.addReport(appointmentId, diagnosis, testRecommended, remarks);
                    alert('Report added successfully!');
                    this.closeModal('reportModal');
                    location.reload();
                } catch (error) {
                    alert('Error: ' + error.message);
                }
            });
        }

        window.onclick = (event) => {
            if (event.target.classList.contains('modal')) {
                event.target.style.display = 'none';
            }
        };
    }
};

window.Doctor = Doctor;