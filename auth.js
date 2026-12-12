// Authentication Logic (Phase 2)
// Uses localStorage to simulate a backend session securely.

function toggleAuthMode() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (loginForm.classList.contains('hidden')) {
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
    } else {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
    }
}

function handleLogin() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        alert("Please enter both email and password.");
        return;
    }

    // Mock Login Request
    console.log("Logging in...", email);
    localStorage.setItem('prohori_auth_token', 'mock_secure_token_12345');
    localStorage.setItem('prohori_user_email', email);
    localStorage.setItem('prohori_user_name', email.split('@')[0]); // Mock name
    
    window.location.href = 'index.html';
}

function handleRegister() {
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    
    if (!name || !email || !password) {
        alert("Please fill out all fields.");
        return;
    }

    // Mock Registration Request
    console.log("Registering...", name);
    localStorage.setItem('prohori_auth_token', 'mock_secure_token_12345');
    localStorage.setItem('prohori_user_email', email);
    localStorage.setItem('prohori_user_name', name);
    
    window.location.href = 'index.html';
}

function handleLogout() {
    // Clear session storage
    localStorage.removeItem('prohori_auth_token');
    localStorage.removeItem('prohori_user_email');
    localStorage.removeItem('prohori_user_name');
    
    window.location.href = 'login.html';
}
