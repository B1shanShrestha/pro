const newAdminName = document.getElementById('newAdminName');
const newAdminEmail = document.getElementById('newAdminEmail');
const newAdminPassword = document.getElementById('newAdminPassword');
const registerBtn = document.getElementById('registerBtn');
const registerMessage = document.getElementById('registerMessage');
const backToHome = document.getElementById('backToHome');

// If already logged in, redirect to dashboard
if (typeof isLoggedIn === 'function' && isLoggedIn()) {
  window.location.href = 'dashboard.php';
}

// Register handler
registerBtn.addEventListener('click', async () => {
  const name = newAdminName.value.trim();
  const email = newAdminEmail.value.trim();
  const password = newAdminPassword.value.trim();

  if (!name || !email || !password) {
    showMessage(registerMessage, 'Please fill in all fields.', 'error');
    return;
  }

  if (!isValidEmail(email)) {
    showMessage(registerMessage, 'Please enter a valid email address.', 'error');
    return;
  }

  if (password.length < 6) {
    showMessage(registerMessage, 'Password must be at least 6 characters.', 'error');
    return;
  }

  registerBtn.disabled = true;
  registerBtn.textContent = 'Registering...';

  try {
    const response = await fetch(`${API_URL}?action=register`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      },
      body: JSON.stringify({ name, email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      showMessage(registerMessage, data.error || 'Registration failed', 'error');
      return;
    }

    showMessage(registerMessage, 'Registration successful! Redirecting to login...', 'success');
    setTimeout(() => {
      window.location.href = 'login.php';
    }, 2000);
  } catch (error) {
    showMessage(registerMessage, 'Network error. Please try again.', 'error');
    console.error(error);
  } finally {
    registerBtn.disabled = false;
    registerBtn.textContent = 'Register Admin';
  }
});

// Back to home
backToHome.addEventListener('click', () => {
  window.location.href = 'index.php';
});
