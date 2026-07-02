<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Dashboard - Sajilo Shift</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <div class="app-shell">
    <header class="app-header">
      <div style="display:flex;align-items:center;gap:14px;">
        <div>
          <h1>Sajilo Shift</h1>
          <p id="pageSubtitle">Dashboard</p>
        </div>
      </div>
      <button id="logoutBtn" class="btn secondary">Logout</button>
    </header>

    <div class="dashboard-container">
      <!-- Admin Sidebar -->
      <aside id="adminSidebar" class="admin-sidebar hidden">
        <nav>
          <button class="nav-item active" data-target="dashboard">Dashboard</button>
          <button class="nav-item" data-target="employees">Manage Employees</button>
          <button class="nav-item" data-target="shifts">Manage Shifts</button>
          <button class="nav-item" data-target="swaps">Swap Requests</button>
        </nav>
      </aside>

      <main>
        <!-- Admin Dashboard Section -->
        <section id="dashboardSection" class="card hidden">
          <h2>Admin Dashboard</h2>
          <p>Welcome, <span id="roleBadge"></span></p>
          <div class="dashboard-stats">
            <div class="stat-card">
              <h3>Total Employees</h3>
              <p id="totalEmployees">0</p>
            </div>
            <div class="stat-card">
              <h3>Active Shifts</h3>
              <p id="totalShifts">0</p>
            </div>
            <div class="stat-card">
              <h3>Pending Swap Requests</h3>
              <p id="totalSwaps">0</p>
            </div>
          </div>
        </section>

        <!-- Manage Employees Section -->
        <section id="employeesSection" class="card hidden">
          <h2>Manage Employees</h2>
          <button id="openCreateEmployeeBtn" type="button" class="btn primary">Add Employee</button>
          <p id="employeeMessage" class="message"></p>

          <h3 style="margin-top: 2rem;">Employee List</h3>
          <div id="employeeList"></div>
        </section>

        <!-- Manage Shifts Section -->
        <section id="shiftsSection" class="card hidden">
          <h2>Manage Shifts</h2>
          <div id="editShiftCard" class="hidden" style="margin-bottom: 2rem; padding: 1rem; border: 1px solid #ddd; border-radius: 4px;">
            <h3>Edit Shift</h3>
            <div class="form-grid">
              <label for="editShiftTitle">Shift Title</label>
              <input id="editShiftTitle" type="text" placeholder="Morning Shift" />
              <label for="editShiftStart">Start Time</label>
              <input id="editShiftStart" type="datetime-local" />
              <label for="editShiftEnd">End Time</label>
              <input id="editShiftEnd" type="datetime-local" />
              <label for="editAssignSelect">Assign to Employee</label>
              <select id="editAssignSelect"></select>
            </div>
            <button id="saveShiftBtn" class="btn primary">Save Shift</button>
            <button id="cancelEditShiftBtn" class="btn secondary">Cancel</button>
            <p id="editShiftMessage" class="message"></p>
          </div>

          <button id="openCreateShiftBtn" type="button" class="btn primary">Create Shift</button>
          <p id="shiftMessage" class="message"></p>

          <h3 style="margin-top: 2rem;">All Shifts</h3>
          <div id="allShifts"></div>
        </section>

        <!-- Swap Requests Section -->
        <section id="swapsSection" class="card hidden">
          <h2>Swap Requests</h2>
          <div id="swapRequests"></div>
        </section>

        <!-- Employee Dashboard Section -->
        <section id="employeeDashboardSection" class="card hidden">
          <h2>My Dashboard</h2>
          <p>Welcome, <span id="employeeBadge"></span></p>
          <div class="dashboard-stats">
            <div class="stat-card">
              <h3>Your Shifts</h3>
              <p id="employeeShiftCount">0</p>
            </div>
            <div class="stat-card">
              <h3>Pending Swap Requests</h3>
              <p id="employeeSwapCount">0</p>
            </div>
          </div>
        </section>

        <!-- Employee Shifts Section -->
        <section id="employeeShiftsSection" class="card hidden">
          <h2>My Shifts</h2>
          <div id="myShifts"></div>
        </section>

        <!-- Request Swap Section -->
        <section id="requestSwapSection" class="card hidden">
          <h2>Request Swap</h2>
          <div class="form-grid">
            <label for="myShiftSelect">Your Shift</label>
            <select id="myShiftSelect"></select>
            <label for="targetEmployeeSelect">Swap with Employee</label>
            <select id="targetEmployeeSelect"></select>
          </div>
          <button id="requestSwapBtn" class="btn primary">Request Swap</button>
          <p id="swapMessage" class="message"></p>
        </section>
      </main>
    </div>
  </div>

  <!-- Employee Modal -->
  <div id="employeeModal" class="modal hidden">
    <div class="modal-overlay" id="employeeModalOverlay"></div>
    <div class="modal-content">
      <button class="modal-close" id="closeEmployeeModal">×</button>
      <h3>Add Employee</h3>
      <div class="form-grid">
        <label for="employeeName">Employee Name</label>
        <input id="employeeName" type="text" placeholder="John Doe" />
        <label for="employeeEmail">Employee Email</label>
        <input id="employeeEmail" type="email" placeholder="john@example.com" />
        <label for="employeePassword">Temporary Password</label>
        <input id="employeePassword" type="password" placeholder="Generate password" />
      </div>
      <div style="display:flex;gap:10px;margin-top:12px;">
        <button id="createEmployeeBtn" type="button" class="btn primary">Add Employee</button>
        <button id="cancelEmployeeBtn" type="button" class="btn secondary">Cancel</button>
      </div>
      <p id="employeeModalMessage" class="message"></p>
    </div>
  </div>

  <!-- Shift Modal -->
  <div id="shiftModal" class="modal hidden">
    <div class="modal-overlay" id="shiftModalOverlay"></div>
    <div class="modal-content">
      <button class="modal-close" id="closeShiftModal">×</button>
      <h3>Create Shift</h3>
      <div class="form-grid">
        <label for="shiftTitle">Shift Title</label>
        <input id="shiftTitle" type="text" placeholder="Morning Shift" />
        <label for="shiftStart">Start Time</label>
        <input id="shiftStart" type="datetime-local" />
        <label for="shiftEnd">End Time</label>
        <input id="shiftEnd" type="datetime-local" />
        <label for="assignSelect">Assign to Employee</label>
        <select id="assignSelect"></select>
      </div>
      <div style="display:flex;gap:10px;margin-top:12px;">
        <button id="createShiftBtn" type="button" class="btn primary">Create Shift</button>
        <button id="cancelShiftBtn" type="button" class="btn secondary">Cancel</button>
      </div>
      <p id="shiftModalMessage" class="message"></p>
    </div>
  </div>

  <script src="shared.js"></script>
  <script src="dashboard.js"></script>
</body>
</html>
