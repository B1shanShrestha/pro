<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Register Admin - Sajilo Shift</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <div class="app-shell">
    <header class="app-header">
      <div>
        <h1>Sajilo Shift</h1>
        <p id="pageSubtitle">Create an admin account</p>
      </div>
    </header>

    <main>
      <section class="card login-card">
        <h2>Register Admin</h2>
        <p class="login-copy">Create an admin account for the first time. After login, you can manage employees from the admin dashboard.</p>

        <div class="form-grid">
          <label for="newAdminName">Admin Name</label>
          <input id="newAdminName" type="text" placeholder="Alex Manager" />
          <label for="newAdminEmail">Admin Email</label>
          <input id="newAdminEmail" type="email" placeholder="admin@example.com" />
          <label for="newAdminPassword">Password</label>
          <input id="newAdminPassword" type="password" placeholder="Create a secure password" />
        </div>

        <button id="registerBtn" class="btn primary">Register Admin</button>
        <p id="registerMessage" class="message"></p>
        <div class="page-footer">
          <button id="backToHome" class="btn secondary">Back to home</button>
        </div>
        <p class="help-text">Admins register only their own account here.</p>
      </section>
    </main>
  </div>

  <script src="shared.js"></script>
  <script src="register.js"></script>
</body>
</html>
