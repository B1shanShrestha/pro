const API_URL = 'api.php';

const homeSection = document.getElementById('homeSection');
const loginSection = document.getElementById('loginSection');
const registerSection = document.getElementById('registerSection');
const adminSection = document.getElementById('adminSection');
const employeeSection = document.getElementById('employeeSection');
const logoutBtn = document.getElementById('logoutBtn');
const pageSubtitle = document.getElementById('pageSubtitle');
const homeLoginBtn = document.getElementById('homeLoginBtn');
const homeRegisterBtn = document.getElementById('homeRegisterBtn');
const backToHomeFromLogin = document.getElementById('backToHomeFromLogin');
const backToHomeFromRegister = document.getElementById('backToHomeFromRegister');
const loginBtn = document.getElementById('loginBtn');
const emailInput = document.getElementById('emailInput');
const passwordInput = document.getElementById('passwordInput');
const loginUserLabel = document.getElementById('loginUserLabel');
const loginMessage = document.getElementById('loginMessage');
const adminRegisterPrompt = document.getElementById('adminRegisterPrompt');
const roleButtons = document.querySelectorAll('.role-pill');
let selectedRole = 'ADMIN';
const newAdminNameInput = document.getElementById('newAdminName');
const newAdminEmailRegisterInput = document.getElementById('newAdminEmailRegister');
const newAdminPasswordInput = document.getElementById('newAdminPassword');
const registerBtn = document.getElementById('registerBtn');
const registerMessage = document.getElementById('registerMessage');
const createEmployeeBtn = document.getElementById('createEmployeeBtn');
const createShiftBtn = document.getElementById('createShiftBtn');
const requestSwapBtn = document.getElementById('requestSwapBtn');
const employeeMessage = document.getElementById('employeeMessage');
const shiftMessage = document.getElementById('shiftMessage');
const swapMessage = document.getElementById('swapMessage');
const employeeList = document.getElementById('employeeList');
const allShifts = document.getElementById('allShifts');
const myShifts = document.getElementById('myShifts');
const employeePasswordInput = document.getElementById('employeePassword');
const swapRequests = document.getElementById('swapRequests');
const assignSelect = document.getElementById('assignSelect');
const myShiftSelect = document.getElementById('myShiftSelect');
const targetEmployeeSelect = document.getElementById('targetEmployeeSelect');
const roleBadge = document.getElementById('roleBadge');
const employeeBadge = document.getElementById('employeeBadge');
const adminNavButtons = document.querySelectorAll('.admin-sidebar button[data-target]');
const employeeNameInput = document.getElementById('employeeName');
const employeeEmailInput = document.getElementById('employeeEmail');
const shiftTitleInput = document.getElementById('shiftTitle');
const shiftStartInput = document.getElementById('shiftStart');
const shiftEndInput = document.getElementById('shiftEnd');
const editShiftCard = document.getElementById('editShiftCard');
const editShiftTitleInput = document.getElementById('editShiftTitle');
const editShiftStartInput = document.getElementById('editShiftStart');
const editShiftEndInput = document.getElementById('editShiftEnd');
const editAssignSelect = document.getElementById('editAssignSelect');
const saveShiftBtn = document.getElementById('saveShiftBtn');
const cancelEditShiftBtn = document.getElementById('cancelEditShiftBtn');
const editShiftMessage = document.getElementById('editShiftMessage');

const state = {
  editingShiftId: null,
  currentUser: null,
  users: [],
  shifts: [],
  swapRequests: []
};

async function apiRequest(action, method = 'GET', body = null) {
  const url = `${API_URL}?action=${action}`;
  const options = { method, headers: {} };

  if (body) {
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

async function loadData() {
  try {
    const [users, shifts, swapRequests] = await Promise.all([
      apiRequest('employees'),
      apiRequest('shifts'),
      apiRequest('swap_requests')
    ]);

    state.users = users;
    state.shifts = shifts;
    state.swapRequests = swapRequests;
  } catch (error) {
    console.error('Could not load data', error);
  }
}

function setCurrentUser(user) {
  state.currentUser = user;
  if (user) {
    pageSubtitle.textContent = `Welcome back, ${user.name}. Manage schedules, shifts, and requests in one place.`;
    showPage(user.role === 'ADMIN' ? 'admin' : 'employee');
    logoutBtn.classList.remove('hidden');
    render();
  } else {
    pageSubtitle.textContent = 'Admin and employee dashboard built with HTML, CSS and JavaScript.';
    showPage('home');
    logoutBtn.classList.add('hidden');
    employeeMessage.textContent = '';
    shiftMessage.textContent = '';
    swapMessage.textContent = '';
    loginMessage.textContent = '';
    registerMessage.textContent = '';
  }
}

function displayMessage(element, message, isError = false) {
  element.textContent = message;
  element.style.color = isError ? 'var(--danger)' : 'var(--muted)';
}

function showPage(page) {
  [homeSection, loginSection, registerSection, adminSection, employeeSection].forEach((section) => {
    section.classList.add('hidden');
  });
  if (page === 'home') homeSection.classList.remove('hidden');
  if (page === 'login') loginSection.classList.remove('hidden');
  if (page === 'register') registerSection.classList.remove('hidden');
  if (page === 'admin') adminSection.classList.remove('hidden');
  if (page === 'employee') employeeSection.classList.remove('hidden');
}

function formatTime(datetime) {
  if (!datetime) return '-';
  return new Date(datetime).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function setSelectedRole(role) {
  selectedRole = role;
  roleButtons.forEach((button) => {
    button.classList.toggle('selected', button.dataset.role === role);
  });

  if (role === 'ADMIN') {
    loginUserLabel.textContent = 'Email';
    emailInput.placeholder = 'admin@example.com';
    passwordInput.placeholder = 'Enter admin password';
    adminRegisterPrompt.classList.remove('hidden');
  } else {
    loginUserLabel.textContent = 'Email or ID';
    emailInput.placeholder = 'employee@example.com or EMP-001';
    passwordInput.placeholder = 'Enter employee password';
    adminRegisterPrompt.classList.add('hidden');
  }
  loginMessage.textContent = '';
}

async function login() {
  const input = emailInput.value.trim();
  const password = passwordInput.value.trim();

  if (!input || !password) {
    displayMessage(loginMessage, 'Enter credentials before logging in.', true);
    return;
  }

  try {
    const data = await apiRequest('login', 'POST', {
      identifier: input,
      password,
      role: selectedRole
    });

    displayMessage(loginMessage, `Logged in as ${selectedRole.toLowerCase()}.`);
    setCurrentUser(data.user);
    await loadData();
    render();
  } catch (error) {
    displayMessage(loginMessage, error.message, true);
  }
}

function logout() {
  setCurrentUser(null);
}

async function createEmployee() {
  const name = employeeNameInput.value.trim();
  const email = employeeEmailInput.value.trim().toLowerCase();
  const password = employeePasswordInput.value.trim();

  if (!name || !email || !password) {
    displayMessage(employeeMessage, 'Enter a name, email, and password.', true);
    return;
  }

  try {
    await apiRequest('create_employee', 'POST', {
      name,
      email,
      password
    });
    employeeNameInput.value = '';
    employeeEmailInput.value = '';
    employeePasswordInput.value = '';
    displayMessage(employeeMessage, `Created ${name}.`);
    await loadData();
    render();
  } catch (error) {
    displayMessage(employeeMessage, error.message, true);
  }
}

async function registerEmployee() {
  const name = newAdminNameInput.value.trim();
  const email = newAdminEmailRegisterInput.value.trim().toLowerCase();
  const password = newAdminPasswordInput.value.trim();

  if (!name || !email || !password) {
    displayMessage(registerMessage, 'Complete all admin details.', true);
    return;
  }

  try {
    await apiRequest('register', 'POST', {
      name,
      email,
      password
    });
    newAdminNameInput.value = '';
    newAdminEmailRegisterInput.value = '';
    newAdminPasswordInput.value = '';
    displayMessage(registerMessage, `Admin account created for ${name}. Please log in.`);
    showPage('login');
  } catch (error) {
    displayMessage(registerMessage, error.message, true);
  }
}

async function createShift() {
  const title = shiftTitleInput.value.trim();
  const start = shiftStartInput.value;
  const end = shiftEndInput.value;
  const assignedTo = assignSelect.value;

  if (!title || !start || !end || !assignedTo) {
    displayMessage(shiftMessage, 'Complete all shift fields.', true);
    return;
  }

  if (new Date(start) >= new Date(end)) {
    displayMessage(shiftMessage, 'Start time must be before end time.', true);
    return;
  }

  try {
    await apiRequest('create_shift', 'POST', {
      title,
      startTime: start,
      endTime: end,
      assignedTo
    });
    shiftTitleInput.value = '';
    shiftStartInput.value = '';
    shiftEndInput.value = '';
    displayMessage(shiftMessage, 'Shift created successfully.');
    await loadData();
    render();
  } catch (error) {
    displayMessage(shiftMessage, error.message, true);
  }
}

function formatForInput(datetime) {
  const dt = new Date(datetime);
  if (Number.isNaN(dt.getTime())) return '';
  const pad = (value) => String(value).padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
}

function openShiftEditor(shift) {
  state.editingShiftId = shift.id;
  editShiftTitleInput.value = shift.title;
  editShiftStartInput.value = formatForInput(shift.startTime);
  editShiftEndInput.value = formatForInput(shift.endTime);
  editAssignSelect.value = shift.assignedTo;
  editShiftMessage.textContent = '';
  document.querySelectorAll('#adminSection .admin-main .card').forEach((card) => {
    card.classList.add('hidden');
  });
  editShiftCard.classList.remove('hidden');
}

function closeShiftEditor() {
  state.editingShiftId = null;
  editShiftTitleInput.value = '';
  editShiftStartInput.value = '';
  editShiftEndInput.value = '';
  editAssignSelect.value = '';
  editShiftMessage.textContent = '';
  editShiftCard.classList.add('hidden');
  document.getElementById('allShiftsCard').classList.remove('hidden');
}

async function saveShiftChanges() {
  const id = state.editingShiftId;
  if (!id) return;

  const title = editShiftTitleInput.value.trim();
  const start = editShiftStartInput.value;
  const end = editShiftEndInput.value;
  const assignedTo = editAssignSelect.value;

  if (!title || !start || !end || !assignedTo) {
    displayMessage(editShiftMessage, 'Complete all shift fields.', true);
    return;
  }

  if (new Date(start) >= new Date(end)) {
    displayMessage(editShiftMessage, 'Start time must be before end time.', true);
    return;
  }

  try {
    await apiRequest('update_shift', 'POST', {
      id,
      title,
      startTime: start,
      endTime: end,
      assignedTo
    });
    displayMessage(editShiftMessage, 'Shift updated successfully.');
    await loadData();
    render();
    closeShiftEditor();
  } catch (error) {
    displayMessage(editShiftMessage, error.message, true);
  }
}

async function editShift(shift) {
  openShiftEditor(shift);
}

async function deleteShift(id) {
  if (!confirm('Delete this shift? This cannot be undone.')) return;

  try {
    await apiRequest('delete_shift', 'POST', { id });
    displayMessage(shiftMessage, 'Shift deleted successfully.');
    await loadData();
    render();
  } catch (error) {
    displayMessage(shiftMessage, error.message, true);
  }
}

async function requestSwap() {
  const shiftId = myShiftSelect.value;
  const targetUserId = targetEmployeeSelect.value;

  if (!shiftId || !targetUserId) {
    displayMessage(swapMessage, 'Select a shift and a coworker.', true);
    return;
  }

  const shift = state.shifts.find((item) => item.id === shiftId);
  if (!shift) {
    displayMessage(swapMessage, 'Selected shift not found.', true);
    return;
  }

  if (shift.assignedTo !== state.currentUser.id) {
    displayMessage(swapMessage, 'You can only request swaps for your own shifts.', true);
    return;
  }

  if (targetUserId === state.currentUser.id) {
    displayMessage(swapMessage, 'Select a different employee.', true);
    return;
  }

  try {
    await apiRequest('swap_requests', 'POST', {
      shiftId,
      requesterId: state.currentUser.id,
      targetUserId
    });
    displayMessage(swapMessage, 'Swap request sent.');
    await loadData();
    render();
  } catch (error) {
    displayMessage(swapMessage, error.message, true);
  }
}

async function deleteEmployee(id, name) {
  if (!confirm(`Delete employee ${name}? This action cannot be undone.`)) return;
  try {
    await apiRequest('delete_employee', 'POST', { id });
    displayMessage(employeeMessage, `Deleted ${name}.`);
    await loadData();
    render();
  } catch (error) {
    displayMessage(employeeMessage, error.message, true);
  }
}

async function changeRequestStatus(requestId, status) {
  try {
    await apiRequest('update_swap_status', 'POST', {
      id: requestId,
      status
    });
    await loadData();
    render();
  } catch (error) {
    console.error('Could not update request status', error);
  }
}

function renderSelectOptions() {
  const employees = state.users.filter((user) => user.role === 'EMPLOYEE');

  assignSelect.innerHTML = '<option value="">Select employee</option>';
  editAssignSelect.innerHTML = '<option value="">Select employee</option>';

  employees.forEach((user) => {
    const option = document.createElement('option');
    option.value = user.id;
    option.textContent = `${user.name} (${user.employeeId})`;
    assignSelect.appendChild(option);

    const editOption = document.createElement('option');
    editOption.value = user.id;
    editOption.textContent = `${user.name} (${user.employeeId})`;
    editAssignSelect.appendChild(editOption);
  });

  myShiftSelect.innerHTML = '<option value="">Select your shift</option>';
  targetEmployeeSelect.innerHTML = '<option value="">Select coworker</option>';
  targetEmployeeSelect.appendChild(new Option('-- Choose coworker --', ''));

  if (state.currentUser) {
    state.shifts
      .filter((shift) => shift.assignedTo === state.currentUser.id)
      .forEach((shift) => {
        myShiftSelect.appendChild(
          new Option(`${shift.title} (${formatTime(shift.startTime)} - ${formatTime(shift.endTime)})`, shift.id)
        );
      });

    state.users
      .filter((user) => user.role === 'EMPLOYEE' && user.id !== state.currentUser.id)
      .forEach((user) => {
        targetEmployeeSelect.appendChild(new Option(`${user.name} (${user.employeeId})`, user.id));
      });
  }
}

function renderTableRows(collection, parent) {
  parent.innerHTML = '';
  if (!collection.length) {
    parent.innerHTML = '<p class="help-text">No items available yet.</p>';
    return;
  }

  collection.forEach((item) => parent.appendChild(item));
}

function createRequestStatusElement(status) {
  const span = document.createElement('span');
  span.className = `status ${status.toLowerCase()}`;
  span.textContent = status;
  return span;
}

function render() {
  renderSelectOptions();

  const allEmployees = state.users.filter((user) => user.role === 'EMPLOYEE');
  const employeeRows = allEmployees.map((user) => {
    const row = document.createElement('div');
    row.className = 'row';
    const main = document.createElement('div');
    main.innerHTML = `<strong>${user.name}</strong><small>${user.email}</small><br /><small>ID: ${user.employeeId}</small>`;
    const meta = document.createElement('div');
    meta.innerHTML = `<small>${user.createdAt.slice(0, 10)}</small>`;
    if (state.currentUser?.role === 'ADMIN') {
      const delBtn = document.createElement('button');
      delBtn.className = 'btn secondary';
      delBtn.textContent = 'Delete';
      delBtn.onclick = () => deleteEmployee(user.id, user.name);
      meta.appendChild(delBtn);
    }
    row.appendChild(main);
    row.appendChild(meta);
    return row;
  });
  renderTableRows(employeeRows, employeeList);

  const shiftRows = state.shifts.map((shift) => {
    const row = document.createElement('div');
    row.className = 'row';
    const assigned = state.users.find((user) => user.id === shift.assignedTo);
    const main = document.createElement('div');
    main.innerHTML = `<strong>${shift.title}</strong><small>${formatTime(shift.startTime)} - ${formatTime(shift.endTime)}</small>`;
    const meta = document.createElement('div');
    meta.innerHTML = `<small>${assigned ? assigned.name : 'Unassigned'}</small>`;

    if (state.currentUser?.role === 'ADMIN') {
      const editBtn = document.createElement('button');
      editBtn.className = 'btn secondary';
      editBtn.textContent = 'Edit';
      editBtn.onclick = () => openShiftEditor(shift);

      const removeBtn = document.createElement('button');
      removeBtn.className = 'btn secondary';
      removeBtn.textContent = 'Delete';
      removeBtn.onclick = () => deleteShift(shift.id);

      meta.appendChild(editBtn);
      meta.appendChild(removeBtn);
    }

    row.appendChild(main);
    row.appendChild(meta);
    return row;
  });
  renderTableRows(shiftRows, allShifts);

  const adminSwapRequestsContainer = document.getElementById('adminSwapRequests');
  if (adminSwapRequestsContainer) {
    const adminRequestRows = state.swapRequests.map((request) => {
      const row = document.createElement('div');
      row.className = 'row';
      const shift = state.shifts.find((item) => item.id === request.shiftId);
      const requester = state.users.find((u) => u.id === request.requesterId);
      const target = state.users.find((u) => u.id === request.targetUserId);
      const main = document.createElement('div');
      main.innerHTML = `
        <strong>${shift ? shift.title : 'Shift removed'}</strong>
        <small>Requester: ${requester ? requester.name : 'Unknown'}</small>
        <small>Target: ${target ? target.name : 'Unknown'}</small>
      `;
      const meta = document.createElement('div');
      meta.appendChild(createRequestStatusElement(request.status));

      if (request.status === 'PENDING') {
        const approveBtn = document.createElement('button');
        approveBtn.className = 'btn secondary';
        approveBtn.textContent = 'Approve';
        approveBtn.onclick = () => changeRequestStatus(request.id, 'APPROVED');

        const rejectBtn = document.createElement('button');
        rejectBtn.className = 'btn secondary';
        rejectBtn.textContent = 'Decline';
        rejectBtn.onclick = () => changeRequestStatus(request.id, 'REJECTED');

        meta.appendChild(approveBtn);
        meta.appendChild(rejectBtn);
      }

      row.appendChild(main);
      row.appendChild(meta);
      return row;
    });
    renderTableRows(adminRequestRows, adminSwapRequestsContainer);
  }

  if (state.currentUser?.role === 'EMPLOYEE') {
    const assignedShifts = state.shifts.filter((shift) => shift.assignedTo === state.currentUser.id);
    const myShiftRows = assignedShifts.map((shift) => {
      const row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = `
        <div>
          <strong>${shift.title}</strong>
          <small>${formatTime(shift.startTime)} - ${formatTime(shift.endTime)}</small>
        </div>
        <div><small>Assigned to you</small></div>
      `;
      return row;
    });
    renderTableRows(myShiftRows, myShifts);

    const requests = state.swapRequests.filter((request) => request.requesterId === state.currentUser.id || request.targetUserId === state.currentUser.id);
    const requestRows = requests.map((request) => {
      const row = document.createElement('div');
      row.className = 'row';
      const shift = state.shifts.find((item) => item.id === request.shiftId);
      const requester = state.users.find((u) => u.id === request.requesterId);
      const target = state.users.find((u) => u.id === request.targetUserId);
      const statusLabel = createRequestStatusElement(request.status);
      const main = document.createElement('div');
      main.innerHTML = `
        <strong>${shift ? shift.title : 'Shift removed'}</strong>
        <small>Requester: ${requester ? requester.name : 'Unknown'}</small>
        <small>Target: ${target ? target.name : 'Unknown'}</small>
      `;
      const meta = document.createElement('div');
      meta.appendChild(statusLabel);

      if (request.targetUserId === state.currentUser.id && request.status === 'PENDING') {
        const approveBtn = document.createElement('button');
        approveBtn.className = 'btn secondary';
        approveBtn.textContent = 'Approve';
        approveBtn.onclick = () => changeRequestStatus(request.id, 'APPROVED');
        const rejectBtn = document.createElement('button');
        rejectBtn.className = 'btn secondary';
        rejectBtn.textContent = 'Reject';
        rejectBtn.onclick = () => changeRequestStatus(request.id, 'REJECTED');
        meta.appendChild(approveBtn);
        meta.appendChild(rejectBtn);
      }

      row.appendChild(main);
      row.appendChild(meta);
      return row;
    });
    renderTableRows(requestRows, swapRequests);
  }
}

loginBtn.addEventListener('click', login);
homeLoginBtn.addEventListener('click', () => showPage('login'));
homeRegisterBtn.addEventListener('click', () => showPage('register'));
registerBtn.addEventListener('click', registerEmployee);
backToHomeFromLogin.addEventListener('click', () => showPage('home'));
backToHomeFromRegister.addEventListener('click', () => showPage('home'));
logoutBtn.addEventListener('click', logout);
createEmployeeBtn.addEventListener('click', createEmployee);
createShiftBtn.addEventListener('click', createShift);
saveShiftBtn.addEventListener('click', saveShiftChanges);
cancelEditShiftBtn.addEventListener('click', () => {
  closeShiftEditor();
});
requestSwapBtn.addEventListener('click', requestSwap);
adminRegisterPrompt.addEventListener('click', () => showPage('register'));
adminNavButtons.forEach((button) => {
  button.addEventListener('click', () => {
    adminNavButtons.forEach((btn) => btn.classList.remove('active'));
    button.classList.add('active');

    document.querySelectorAll('#adminSection .admin-main .card').forEach((card) => {
      card.classList.add('hidden');
    });

    const targetId = button.dataset.target;
    const target = document.getElementById(targetId);
    if (target) {
      target.classList.remove('hidden');
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
roleButtons.forEach((button) => {
  button.addEventListener('click', () => setSelectedRole(button.dataset.role));
});

setSelectedRole('ADMIN');
loadData().then(() => setCurrentUser(null));
