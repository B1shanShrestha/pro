<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Login - Sajilo Shift</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <div class="app-shell">
    <header class="app-header">
      <div>
        <h1>Sajilo Shift</h1>
        <p id="pageSubtitle">Admin and employee login</p>
      </div>
    </header>

    <main>
      <section class="card login-card">
        <h2>Login</h2>
        <p class="login-copy">Select your role and log in with your admin email or employee ID.</p>

        <div class="role-selector">
          <button type="button" data-role="ADMIN" class="role-pill selected">Admin</button>
          <button type="button" data-role="EMPLOYEE" class="role-pill">Employee</button>
        </div>

        <div class="form-grid">
          <label id="loginUserLabel" for="emailInput">Email</label>
          <input id="emailInput" type="text" placeholder="admin@example.com" />
          <label for="passwordInput">Password</label>
          <input id="passwordInput" type="password" placeholder="Enter password" />
        </div>

        <button id="loginBtn" class="btn primary">Login</button>
        <button id="adminRegisterPrompt" class="btn secondary">Don't have account? Register</button>
        <p id="loginMessage" class="message"></p>
        <div class="page-footer">
          <button id="backToHome" class="btn secondary">Back to home</button>
        </div>
        <p class="help-text">Use admin email or employee ID with the password assigned by admin.</p>
      </section>
    </main>
  </div>

  <script src="shared.js"></script>
  <script src="login.js"></script>
</body>
</html>
