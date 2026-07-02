const API_URL = 'api.php';

// Utility function to show messages
function showMessage(element, message, type = 'info') {
  if (!element) {
    return;
  }
  element.textContent = message;
  element.className = `message ${type}`;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Utility function for API requests
async function apiRequest(action, method = 'GET', body = null) {
  const url = `${API_URL}?action=${action}`;
  const options = {
    method,
    credentials: 'same-origin',
    headers: {
      'X-Requested-With': 'XMLHttpRequest'
    }
  };

  if (body !== null) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || response.statusText || 'Request failed');
  }

  return data;
}

// Check if user is logged in
function isLoggedIn() {
  return localStorage.getItem('user') !== null;
}

// Get current user
function getCurrentUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

// Logout
function logout() {
  fetch(`${API_URL}?action=logout`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'X-Requested-With': 'XMLHttpRequest' }
  }).catch(() => {});

  localStorage.removeItem('user');
  window.location.href = 'index.php';
}

// Redirect to login if not authenticated
function requireAuth() {
  if (!isLoggedIn()) {
    window.location.href = 'login.php';
  }
}

// Redirect to dashboard if already logged in
function requireGuest() {
  if (isLoggedIn()) {
    window.location.href = 'dashboard.php';
  }
}

// Keep session helpers available through defined functions only
