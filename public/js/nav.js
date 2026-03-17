function setupNav() {
    const user = ApiService.getUser();
    if (!user) return;

    const navMap = {
        patient: [
            { href: '/patient/dashboard.html',           label: 'Dashboard' },
            { href: '/patient/book-appointment.html',    label: 'Book Appointment' },
            { href: '/patient/appointments.html',        label: 'My Appointments' }
        ],
        doctor: [
            { href: '/doctor/dashboard.html', label: 'Dashboard' }
        ],
        receptionist: [
            { href: '/receptionist/dashboard.html', label: 'Dashboard' }
        ],
        admin: [
            { href: '/admin/dashboard.html',    label: 'Dashboard' },
            { href: '/admin/users.html',        label: 'Users' },
            { href: '/admin/create-user.html',  label: 'Create User' }
        ]
    };

    const links = (navMap[user.role] || [])
        .map(l => `<a href="${l.href}">${l.label}</a>`)
        .join('');

    document.getElementById('navLinks').innerHTML = `
        ${links}
        <span class="nav-user">${Utils.escapeHtml(user.name)}</span>
        <button onclick="Auth.logout()" class="btn btn-sm btn-logout">Logout</button>
    `;
}

window.setupNav = setupNav;
