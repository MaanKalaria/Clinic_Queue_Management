if (Auth.isLoggedIn()) {
    Auth.redirectToDashboard();
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email    = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const alertContainer = document.getElementById('alertContainer');
    alertContainer.innerHTML = '';

    try {
        await Auth.handleLogin(email, password);
    } catch (error) {
        alertContainer.innerHTML = `<div class="alert alert-error">${error.message}</div>`;
    }
});