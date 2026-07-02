<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sajilo Shift</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <div class="app-shell">
    <header class="app-header">
      <div>
        <h1>Sajilo Shift</h1>
        <p id="pageSubtitle">Admin and employee dashboard built with HTML, CSS and JavaScript.</p>
      </div>
      <button id="logoutBtn" class="btn secondary hidden">Logout</button>
    </header>

    <main>
      <section class="card login-card home-hero">
        <div class="hero-copy">
          <p class="eyebrow">ShiftHub</p>
          <h2>Build fast, flexible shift workflows for teams of any size.</h2>
          <p class="login-copy">Admins can register once, configure schedules, and add team members. Employees log in with their assigned ID and password to view shifts and request swaps.</p>
          <div class="home-actions">
            <button id="homeLoginBtn" class="btn primary">Login</button>
            <button id="homeRegisterBtn" class="btn secondary">Register Admin</button>
          </div>
          <div class="hero-flows">
            <div class="flow-chip">Admin registration</div>
            <div class="flow-chip">Shift creation</div>
            <div class="flow-chip">Employee swap requests</div>
          </div>
        </div>
        <div class="hero-visual">
          <div class="hero-badge">Fast onboarding</div>
          <div class="hero-card-grid">
            <div class="hero-card">
              <strong>Admin dashboard</strong>
              <p>Control teams and assign shifts with confidence.</p>
            </div>
            <div class="hero-card hero-card-accent">
              <strong>Employee view</strong>
              <p>Track your assigned shifts and swap requests.</p>
            </div>
            <div class="hero-card">
              <strong>Secure access</strong>
              <p>Admin and employee login work independently.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>

  <script src="shared.js"></script>
  <script>
    const homeLoginBtn = document.getElementById('homeLoginBtn');
    const homeRegisterBtn = document.getElementById('homeRegisterBtn');
    const logoutBtn = document.getElementById('logoutBtn');

    // Show logout button if user is logged in
    if (isLoggedIn()) {
      logoutBtn.classList.remove('hidden');
    }

    // Navigation
    homeLoginBtn.addEventListener('click', () => {
      window.location.href = 'login.php';
    });

    homeRegisterBtn.addEventListener('click', () => {
      window.location.href = 'register.php';
    });

    logoutBtn.addEventListener('click', () => {
      logout();
    });
  </script>
</body>
</html>
