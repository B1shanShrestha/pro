const state = {
  editingShiftId: null,
  currentUser: null,
  users: [],
  shifts: [],
  swapRequests: []
};
state.editingEmployeeId = null;

// Get current user safely
const currentUser = getCurrentUser();
if (!currentUser) {
  window.location.href = 'login.php';
}
state.currentUser = currentUser;
const logoutBtn = document.getElementById('logoutBtn');
const adminSidebar = document.getElementById('adminSidebar');
const pageSubtitle = document.getElementById('pageSubtitle');

// Elements for admin
const dashboardSection = document.getElementById('dashboardSection');
const employeesSection = document.getElementById('employeesSection');
const shiftsSection = document.getElementById('shiftsSection');
const swapsSection = document.getElementById('swapsSection');
const createEmployeeBtn = document.getElementById('createEmployeeBtn');
const createShiftBtn = document.getElementById('createShiftBtn');
const requestSwapBtn = document.getElementById('requestSwapBtn');
const employeeMessage = document.getElementById('employeeMessage');
const shiftMessage = document.getElementById('shiftMessage');
const swapMessage = document.getElementById('swapMessage');
const employeeList = document.getElementById('employeeList');
const allShifts = document.getElementById('allShifts');
const myShifts = document.getElementById('myShifts');
const swapRequests = document.getElementById('swapRequests');

// Elements for employee
const employeeDashboardSection = document.getElementById('employeeDashboardSection');
const employeeShiftsSection = document.getElementById('employeeShiftsSection');
const requestSwapSection = document.getElementById('requestSwapSection');
const employeeBadge = document.getElementById('employeeBadge');
const roleBadge = document.getElementById('roleBadge');

// Navigation buttons
const adminNavButtons = document.querySelectorAll('.admin-sidebar button[data-target]');

// Show/hide sections based on role
if (currentUser.role === 'ADMIN') {
  adminSidebar.classList.remove('hidden');
  dashboardSection.classList.remove('hidden');
  pageSubtitle.textContent = 'Admin Dashboard';
  roleBadge.textContent = currentUser.name;

  // Admin navigation
  adminNavButtons.forEach(button => {
    button.addEventListener('click', () => {
      adminNavButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');

      const target = button.dataset.target;
      dashboardSection.classList.add('hidden');
      employeesSection.classList.add('hidden');
      shiftsSection.classList.add('hidden');
      swapsSection.classList.add('hidden');

      switch (target) {
        case 'dashboard':
          dashboardSection.classList.remove('hidden');
          break;
        case 'employees':
          employeesSection.classList.remove('hidden');
          break;
        case 'shifts':
          shiftsSection.classList.remove('hidden');
          break;
        case 'swaps':
          swapsSection.classList.remove('hidden');
          break;
      }
    });
  });
  // Fallback: ensure nav listeners are attached to nav-item buttons too
  const fallbackNavButtons = document.querySelectorAll('.admin-sidebar .nav-item');
  if (fallbackNavButtons && fallbackNavButtons.length) {
    fallbackNavButtons.forEach(btn => {
      if (!btn.dataset._navAttached) {
        btn.addEventListener('click', (e) => {
          adminNavButtons.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const target = btn.dataset.target;
          dashboardSection.classList.add('hidden');
          employeesSection.classList.add('hidden');
          shiftsSection.classList.add('hidden');
          swapsSection.classList.add('hidden');
          switch (target) {
            case 'dashboard': dashboardSection.classList.remove('hidden'); break;
            case 'employees': employeesSection.classList.remove('hidden'); break;
            case 'shifts': shiftsSection.classList.remove('hidden'); break;
            case 'swaps': swapsSection.classList.remove('hidden'); break;
          }
        });
        btn.dataset._navAttached = '1';
      }
    });
  }
  // Sidebar toggle (collapse / open drawer)
  const navToggle = document.getElementById('navToggle');
  const sidebar = document.getElementById('adminSidebar');
  // create backdrop for small screens
  let backdrop = document.querySelector('.sidebar-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'sidebar-backdrop';
    document.body.appendChild(backdrop);
  }

  function setSidebarCollapsed(collapsed) {
    if (!sidebar) return;
    if (collapsed) sidebar.classList.add('collapsed'); else sidebar.classList.remove('collapsed');
    localStorage.setItem('sidebarCollapsed', collapsed ? '1' : '0');
  }

  function setSidebarOpen(open) {
    if (!sidebar) return;
    if (open) {
      sidebar.classList.add('open');
      backdrop.classList.add('open');
    } else {
      sidebar.classList.remove('open');
      backdrop.classList.remove('open');
    }
  }

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      // on small screens toggle open/close; on large screens toggle collapsed state
      if (window.innerWidth <= 900) {
        const isOpen = sidebar.classList.contains('open');
        setSidebarOpen(!isOpen);
      } else {
        const isCollapsed = sidebar.classList.contains('collapsed');
        setSidebarCollapsed(!isCollapsed);
      }
    });
  }

  backdrop.addEventListener('click', () => setSidebarOpen(false));

  // restore state
  const savedCollapsed = localStorage.getItem('sidebarCollapsed');
  if (savedCollapsed === '1') setSidebarCollapsed(true);
} else {
  employeeDashboardSection.classList.remove('hidden');
  employeeShiftsSection.classList.remove('hidden');
  requestSwapSection.classList.remove('hidden');
  pageSubtitle.textContent = 'Employee Dashboard';
  employeeBadge.textContent = currentUser.name;
}

// Logout
logoutBtn.addEventListener('click', () => {
  logout();
});

// Load data on page load
async function loadData() {
  try {
    const [users, shifts, swapRequestsData] = await Promise.all([
      apiRequest('employees'),
      apiRequest('shifts'),
      apiRequest('swap_requests')
    ]);

    state.users = users;
    state.shifts = shifts;
    state.swapRequests = swapRequestsData;

    if (currentUser.role === 'ADMIN') {
      renderEmployeeList();
      renderShifts();
      renderSwapRequests();
      updateDashboardStats();
      populateSelects();
    } else {
      renderEmployeeShifts();
      renderMyShiftSelect();
      updateEmployeeDashboardStats();
    }
  } catch (error) {
    console.error('Could not load data:', error);
  }
}

function updateDashboardStats() {
  document.getElementById('totalEmployees').textContent = state.users.length;
  document.getElementById('totalShifts').textContent = state.shifts.length;
  document.getElementById('totalSwaps').textContent = state.swapRequests.filter(r => r.status === 'PENDING').length;
}

function updateEmployeeDashboardStats() {
  const myShifts = state.shifts.filter(s => s.assignedToId === currentUser.id);
  const mySwaps = state.swapRequests.filter(r => (r.requestedByUserId === currentUser.id || r.targetEmployeeId === currentUser.id) && r.status === 'PENDING');
  document.getElementById('employeeShiftCount').textContent = myShifts.length;
  document.getElementById('employeeSwapCount').textContent = mySwaps.length;
}

function renderEmployeeList() {
  employeeList.innerHTML = state.users
    .filter(u => u.role === 'EMPLOYEE')
    .map(emp => `
      <div class="card" style="margin-bottom: 1rem;">
        <div style="display: flex; justify-content: space-between;">
          <div>
            <h4>${emp.name}</h4>
            <p>${emp.email} (${emp.employeeId})</p>
          </div>
          <div style="display:flex;gap:0.5rem;align-items:center;">
            <button class="btn secondary small" onclick="openEditEmployee('${emp.id}')">Edit</button>
            <button class="btn secondary small" onclick="deleteEmployee('${emp.id}')">Delete</button>
          </div>
        </div>
      </div>
    `)
    .join('');
}

// Open edit modal for employee
function openEditEmployee(id) {
  const user = state.users.find(u => u.id === id);
  if (!user) return;
  state.editingEmployeeId = id;
  showModal(employeeModal);
  document.getElementById('employeeName').value = user.name;
  document.getElementById('employeeEmail').value = user.email;
  document.getElementById('employeePassword').value = '';
  // change primary button label to indicate editing
  const btn = document.getElementById('createEmployeeBtn');
  if (btn) btn.textContent = 'Save Changes';
}

function renderShifts() {
  allShifts.innerHTML = state.shifts
    .map(shift => `
      <div class="card" style="margin-bottom: 1rem;">
        <div style="display: flex; justify-content: space-between;">
          <div>
            <h4>${shift.title}</h4>
            <p>${new Date(shift.startTime).toLocaleString()} - ${new Date(shift.endTime).toLocaleString()}</p>
            <p>Assigned to: ${state.users.find(u => u.id === shift.assignedToId)?.name || 'Unassigned'}</p>
          </div>
          <div style="display: flex; gap: 0.5rem;">
            <button class="btn secondary small" onclick="editShift('${shift.id}')">Edit</button>
            <button class="btn secondary small" onclick="deleteShift('${shift.id}')">Delete</button>
          </div>
        </div>
      </div>
    `)
    .join('');
}

function renderSwapRequests() {
  swapRequests.innerHTML = state.swapRequests
    .map(req => `
      <div class="card" style="margin-bottom: 1rem;">
        <div>
          <h4>${state.users.find(u => u.id === req.requestedByUserId)?.name} wants to swap with ${state.users.find(u => u.id === req.targetEmployeeId)?.name}</h4>
          <p>Status: ${req.status}</p>
          ${req.status === 'PENDING' ? `
            <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
              <button class="btn primary small" onclick="approveSwap('${req.id}')">Approve</button>
              <button class="btn secondary small" onclick="rejectSwap('${req.id}')">Reject</button>
            </div>
          ` : ''}
        </div>
      </div>
    `)
    .join('');
}

function renderEmployeeShifts() {
  const employeeShifts = state.shifts.filter(s => s.assignedToId === currentUser.id);
  myShifts.innerHTML = employeeShifts
    .map(shift => `
      <div class="card" style="margin-bottom: 1rem;">
        <h4>${shift.title}</h4>
        <p>${new Date(shift.startTime).toLocaleString()} - ${new Date(shift.endTime).toLocaleString()}</p>
      </div>
    `)
    .join('');
}

function populateSelects() {
  const employeeSelect = document.getElementById('assignSelect');
  const editEmployeeSelect = document.getElementById('editAssignSelect');
  const selectHTML = state.users
    .filter(u => u.role === 'EMPLOYEE')
    .map(emp => `<option value="${emp.id}">${emp.name}</option>`)
    .join('');

  employeeSelect.innerHTML = '<option value="">-- Select Employee --</option>' + selectHTML;
  editEmployeeSelect.innerHTML = '<option value="">-- Select Employee --</option>' + selectHTML;
}

function renderMyShiftSelect() {
  const myShiftSelect = document.getElementById('myShiftSelect');
  const targetEmployeeSelect = document.getElementById('targetEmployeeSelect');

  const myShiftList = state.shifts.filter(s => s.assignedToId === currentUser.id);
  myShiftSelect.innerHTML = '<option value="">-- Select Your Shift --</option>' + myShiftList
    .map(shift => `<option value="${shift.id}">${shift.title}</option>`)
    .join('');

  const otherEmployees = state.users.filter(u => u.role === 'EMPLOYEE' && u.id !== currentUser.id);
  targetEmployeeSelect.innerHTML = '<option value="">-- Select Employee --</option>' + otherEmployees
    .map(emp => `<option value="${emp.id}">${emp.name}</option>`)
    .join('');
}

// Create employee
createEmployeeBtn.addEventListener('click', async () => {
  const name = document.getElementById('employeeName').value.trim();
  const email = document.getElementById('employeeEmail').value.trim();
  const password = document.getElementById('employeePassword').value.trim();

  if (!name || !email) {
    showMessage(document.getElementById('employeeModalMessage') || employeeMessage, 'Please fill in all fields.', 'error');
    return;
  }

  if (!isValidEmail(email)) {
    showMessage(document.getElementById('employeeModalMessage') || employeeMessage, 'Please enter a valid email address.', 'error');
    return;
  }

  try {
    if (state.editingEmployeeId) {
      // update existing
      await apiRequest('update_employee', 'POST', { id: state.editingEmployeeId, name, email, password });
      showMessage(document.getElementById('employeeModalMessage') || employeeMessage, 'Employee updated!', 'success');
      state.editingEmployeeId = null;
      const btn = document.getElementById('createEmployeeBtn'); if (btn) btn.textContent = 'Add Employee';
    } else {
      // create new
      const pw = password || 'TempPass123';
      await apiRequest('create_employee', 'POST', { name, email, password: pw });
      showMessage(document.getElementById('employeeModalMessage') || employeeMessage, 'Employee created successfully!', 'success');
    }
    document.getElementById('employeeName').value = '';
    document.getElementById('employeeEmail').value = '';
    document.getElementById('employeePassword').value = '';
    loadData();
    hideModal(employeeModal);
  } catch (error) {
    showMessage(document.getElementById('employeeModalMessage') || employeeMessage, error.message, 'error');
  }
});

// Create shift
createShiftBtn.addEventListener('click', async () => {
  const title = document.getElementById('shiftTitle').value.trim();
  const startTime = document.getElementById('shiftStart').value;
  const endTime = document.getElementById('shiftEnd').value;
  const assignedToId = document.getElementById('assignSelect').value;

  if (!title || !startTime || !endTime) {
    showMessage(document.getElementById('shiftModalMessage') || shiftMessage, 'Please fill in all fields.', 'error');
    return;
  }

  try {
    await apiRequest('create_shift', 'POST', { title, startTime, endTime, assignedTo: assignedToId });
    showMessage(document.getElementById('shiftModalMessage') || shiftMessage, 'Shift created successfully!', 'success');
    document.getElementById('shiftTitle').value = '';
    document.getElementById('shiftStart').value = '';
    document.getElementById('shiftEnd').value = '';
    document.getElementById('assignSelect').value = '';
    loadData();
    hideModal(shiftModal);
  } catch (error) {
    showMessage(document.getElementById('shiftModalMessage') || shiftMessage, error.message, 'error');
  }
});

// Request swap
requestSwapBtn.addEventListener('click', async () => {
  const myShiftId = document.getElementById('myShiftSelect').value;
  const targetEmployeeId = document.getElementById('targetEmployeeSelect').value;

  if (!myShiftId || !targetEmployeeId) {
    showMessage(swapMessage, 'Please select both shift and employee.', 'error');
    return;
  }

  try {
    await apiRequest('request_swap', 'POST', { shiftId: myShiftId, targetEmployeeId });
    showMessage(swapMessage, 'Swap request submitted!', 'success');
    loadData();
  } catch (error) {
    showMessage(swapMessage, error.message, 'error');
  }
});

// Delete functions
async function deleteEmployee(id) {
  if (confirm('Are you sure?')) {
    try {
      await apiRequest('delete_employee', 'POST', { id });
      loadData();
    } catch (error) {
      alert(error.message);
    }
  }
}

async function deleteShift(id) {
  if (confirm('Are you sure?')) {
    try {
      await apiRequest('delete_shift', 'POST', { id });
      loadData();
    } catch (error) {
      alert(error.message);
    }
  }
}

// Edit shift
function editShift(id) {
  const shift = state.shifts.find(s => s.id === id);
  state.editingShiftId = id;
  document.getElementById('editShiftCard').classList.remove('hidden');
  document.getElementById('editShiftTitle').value = shift.title;
  document.getElementById('editShiftStart').value = shift.startTime;
  document.getElementById('editShiftEnd').value = shift.endTime;
  document.getElementById('editAssignSelect').value = shift.assignedToId;
}

document.getElementById('saveShiftBtn').addEventListener('click', async () => {
  const title = document.getElementById('editShiftTitle').value.trim();
  const startTime = document.getElementById('editShiftStart').value;
  const endTime = document.getElementById('editShiftEnd').value;
  const assignedToId = document.getElementById('editAssignSelect').value;

  try {
    await apiRequest('update_shift', 'POST', { id: state.editingShiftId, title, startTime, endTime, assignedToId });
    showMessage(document.getElementById('editShiftMessage'), 'Shift updated!', 'success');
    document.getElementById('editShiftCard').classList.add('hidden');
    loadData();
  } catch (error) {
    showMessage(document.getElementById('editShiftMessage'), error.message, 'error');
  }
});

document.getElementById('cancelEditShiftBtn').addEventListener('click', () => {
  document.getElementById('editShiftCard').classList.add('hidden');
  state.editingShiftId = null;
});

// Approve/Reject swap
async function approveSwap(id) {
  try {
    await apiRequest('approve_swap', 'POST', { id });
    loadData();
  } catch (error) {
    alert(error.message);
  }
}

async function rejectSwap(id) {
  try {
    await apiRequest('reject_swap', 'POST', { id });
    loadData();
  } catch (error) {
    alert(error.message);
  }
}

// Load data on page load
loadData();

// Modal handling for employee and shift forms
const openCreateEmployeeBtn = document.getElementById('openCreateEmployeeBtn');
const employeeModal = document.getElementById('employeeModal');
const employeeModalOverlay = document.getElementById('employeeModalOverlay');
const closeEmployeeModal = document.getElementById('closeEmployeeModal');
const cancelEmployeeBtn = document.getElementById('cancelEmployeeBtn');

const openCreateShiftBtn = document.getElementById('openCreateShiftBtn');
const shiftModal = document.getElementById('shiftModal');
const shiftModalOverlay = document.getElementById('shiftModalOverlay');
const closeShiftModal = document.getElementById('closeShiftModal');
const cancelShiftBtn = document.getElementById('cancelShiftBtn');

function showModal(modal) {
  if (!modal) return;
  modal.classList.remove('hidden');
}

function hideModal(modal) {
  if (!modal) return;
  modal.classList.add('hidden');
}

if (openCreateEmployeeBtn) {
  openCreateEmployeeBtn.addEventListener('click', () => {
    showModal(employeeModal);
    setTimeout(() => document.getElementById('employeeName').focus(), 120);
  });
}
else console.warn('openCreateEmployeeBtn not found');
if (employeeModalOverlay) employeeModalOverlay.addEventListener('click', () => hideModal(employeeModal));
if (closeEmployeeModal) closeEmployeeModal.addEventListener('click', () => hideModal(employeeModal));
if (cancelEmployeeBtn) cancelEmployeeBtn.addEventListener('click', () => hideModal(employeeModal));
else console.warn('employee modal controls missing');

if (openCreateShiftBtn) {
  openCreateShiftBtn.addEventListener('click', () => {
    showModal(shiftModal);
    setTimeout(() => document.getElementById('shiftTitle').focus(), 120);
  });
}
else console.warn('openCreateShiftBtn not found');
if (shiftModalOverlay) shiftModalOverlay.addEventListener('click', () => hideModal(shiftModal));
if (closeShiftModal) closeShiftModal.addEventListener('click', () => hideModal(shiftModal));
if (cancelShiftBtn) cancelShiftBtn.addEventListener('click', () => hideModal(shiftModal));
else console.warn('shift modal controls missing');

// Close modals with Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    hideModal(employeeModal);
    hideModal(shiftModal);
  }
});

// Ensure critical buttons are attached after DOM is ready — robust rebind
function bindAdminButtons() {
  try {
    const openEmp = document.getElementById('openCreateEmployeeBtn');
    const createEmp = document.getElementById('createEmployeeBtn');
    const openShift = document.getElementById('openCreateShiftBtn');
    const createSh = document.getElementById('createShiftBtn');

    if (openEmp) {
      openEmp.style.pointerEvents = 'auto';
      openEmp.removeEventListener && openEmp.removeEventListener('click', () => {});
      openEmp.addEventListener('click', () => showModal(employeeModal));
    }

    if (createEmp) {
      createEmp.style.pointerEvents = 'auto';
      // avoid duplicate handlers by cloning node
      const newCreateEmp = createEmp.cloneNode(true);
      createEmp.parentNode.replaceChild(newCreateEmp, createEmp);
      newCreateEmp.addEventListener('click', async (e) => {
        // call existing handler logic by dispatching custom event
        const event = new Event('createEmployeeAction');
        document.dispatchEvent(event);
      });
    }

    if (openShift) {
      openShift.style.pointerEvents = 'auto';
      openShift.removeEventListener && openShift.removeEventListener('click', () => {});
      openShift.addEventListener('click', () => showModal(shiftModal));
    }

    if (createSh) {
      createSh.style.pointerEvents = 'auto';
      const newCreateSh = createSh.cloneNode(true);
      createSh.parentNode.replaceChild(newCreateSh, createSh);
      newCreateSh.addEventListener('click', () => {
        const event = new Event('createShiftAction');
        document.dispatchEvent(event);
      });
    }

    // wire the custom events to existing handlers
    document.removeEventListener('createEmployeeAction', createEmployeeProxy);
    document.removeEventListener('createShiftAction', createShiftProxy);
    document.addEventListener('createEmployeeAction', createEmployeeProxy);
    document.addEventListener('createShiftAction', createShiftProxy);
  } catch (err) {
    console.error('bindAdminButtons error', err);
  }
}

// proxies that call the original functions (existing code expects element-level handlers)
async function createEmployeeProxy() {
  // reuse the same logic by triggering click on existing element handler if present
  try {
    // call the handler body directly
    const name = document.getElementById('employeeName').value.trim();
    const email = document.getElementById('employeeEmail').value.trim();
    const password = document.getElementById('employeePassword').value.trim();

    if (!name || !email) {
      showMessage(document.getElementById('employeeModalMessage') || employeeMessage, 'Please fill in all fields.', 'error');
      return;
    }

    if (!isValidEmail(email)) {
      showMessage(document.getElementById('employeeModalMessage') || employeeMessage, 'Please enter a valid email address.', 'error');
      return;
    }

    if (state.editingEmployeeId) {
      await apiRequest('update_employee', 'POST', { id: state.editingEmployeeId, name, email, password });
      showMessage(document.getElementById('employeeModalMessage') || employeeMessage, 'Employee updated!', 'success');
      state.editingEmployeeId = null;
      const btn = document.getElementById('createEmployeeBtn'); if (btn) btn.textContent = 'Add Employee';
    } else {
      const pw = password || 'TempPass123';
      await apiRequest('create_employee', 'POST', { name, email, password: pw });
      showMessage(document.getElementById('employeeModalMessage') || employeeMessage, 'Employee created successfully!', 'success');
    }
    document.getElementById('employeeName').value = '';
    document.getElementById('employeeEmail').value = '';
    document.getElementById('employeePassword').value = '';
    loadData();
    hideModal(employeeModal);
  } catch (error) {
    showMessage(document.getElementById('employeeModalMessage') || employeeMessage, error.message, 'error');
  }
}

async function createShiftProxy() {
  try {
    const title = document.getElementById('shiftTitle').value.trim();
    const startTime = document.getElementById('shiftStart').value;
    const endTime = document.getElementById('shiftEnd').value;
    const assignedToId = document.getElementById('assignSelect').value;

    if (!title || !startTime || !endTime) {
      showMessage(document.getElementById('shiftModalMessage') || shiftMessage, 'Please fill in all fields.', 'error');
      return;
    }

    await apiRequest('create_shift', 'POST', { title, startTime, endTime, assignedTo: assignedToId });
    showMessage(document.getElementById('shiftModalMessage') || shiftMessage, 'Shift created successfully!', 'success');
    document.getElementById('shiftTitle').value = '';
    document.getElementById('shiftStart').value = '';
    document.getElementById('shiftEnd').value = '';
    document.getElementById('assignSelect').value = '';
    loadData();
    hideModal(shiftModal);
  } catch (error) {
    showMessage(document.getElementById('shiftModalMessage') || shiftMessage, error.message, 'error');
  }
}

// bind on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bindAdminButtons);
} else {
  bindAdminButtons();
}
