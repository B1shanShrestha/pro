const emailInput = document.getElementById('emailInput');
const passwordInput = document.getElementById('passwordInput');
const loginBtn = document.getElementById('loginBtn');
const loginUserLabel = document.getElementById('loginUserLabel');
const loginMessage = document.getElementById('loginMessage');
const adminRegisterPrompt = document.getElementById('adminRegisterPrompt');
const roleButtons = document.querySelectorAll('.role-pill');
const backToHome = document.getElementById('backToHome');

// If already logged in, redirect to dashboard
if (typeof isLoggedIn === 'function' && isLoggedIn()) {
  window.location.href = 'dashboard.php';
}

let selectedRole = 'ADMIN';

// Role selection
roleButtons.forEach(button => {
  button.addEventListener('click', () => {
    roleButtons.forEach(btn => btn.classList.remove('selected'));
    button.classList.add('selected');
    selectedRole = button.dataset.role;

    // Update UI based on role
    if (selectedRole === 'ADMIN') {
      loginUserLabel.textContent = 'Email';
      emailInput.placeholder = 'admin@example.com';
      adminRegisterPrompt.classList.add('hidden');
    } else {
      loginUserLabel.textContent = 'Employee ID or Email';
      emailInput.placeholder = 'EMP-001 or employee@example.com';
      adminRegisterPrompt.classList.remove('hidden');
    }
  });
});

// Login handler
loginBtn.addEventListener('click', async () => {
  const identifier = emailInput.value.trim();
  const password = passwordInput.value.trim();

  if (!identifier || !password) {
    showMessage(loginMessage, 'Please fill in all fields.', 'error');
    return;
  }

  loginBtn.disabled = true;
  loginBtn.textContent = 'Logging in...';

  try {
    const response = await fetch(`${API_URL}?action=login`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      },
      body: JSON.stringify({ identifier, password, role: selectedRole })
    });

    const data = await response.json();

    if (!response.ok) {
      showMessage(loginMessage, data.error || 'Login failed', 'error');
      return;
    }

    // Store user in localStorage and redirect
    localStorage.setItem('user', JSON.stringify(data.user));
    window.location.href = 'dashboard.php';
  } catch (error) {
    showMessage(loginMessage, 'Network error. Please try again.', 'error');
    console.error(error);
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = 'Login';
  }
});

// Back to home
backToHome.addEventListener('click', () => {
  window.location.href = 'index.php';
});

// Register prompt for employees
adminRegisterPrompt.addEventListener('click', () => {
  window.location.href = 'register.php';
});
