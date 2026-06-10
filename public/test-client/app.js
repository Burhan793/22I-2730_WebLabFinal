// API base URL
const BASE_URL = 'http://localhost:5000/api';

// State management
let activeToken = localStorage.getItem('library_jwt') || '';
let currentUser = JSON.parse(localStorage.getItem('library_user')) || null;

// Endpoint definitions
const endpoints = [
  // --- AUTHENTICATION ---
  {
    id: 'login',
    name: 'User Login',
    method: 'POST',
    path: '/auth/login',
    role: 'all',
    description: 'Authenticate user and receive JWT token.',
    fields: [
      { name: 'email', label: 'Email', type: 'email', default: 'john@library.com' },
      { name: 'password', label: 'Password', type: 'password', default: 'Member@1234' }
    ]
  },
  {
    id: 'register',
    name: 'Member Registration',
    method: 'POST',
    path: '/auth/register',
    role: 'all',
    description: 'Register a new Member user (role is forced to Member).',
    fields: [
      { name: 'name', label: 'Full Name', type: 'text', default: 'Robert Downy' },
      { name: 'email', label: 'Email', type: 'email', default: 'robert@library.com' },
      { name: 'password', label: 'Password', type: 'password', default: 'Rob@1234' }
    ]
  },
  {
    id: 'profile-get',
    name: 'Get Own Profile',
    method: 'GET',
    path: '/auth/profile',
    role: 'all',
    description: 'Fetch detailed profile for the logged in user.',
    fields: []
  },
  {
    id: 'profile-patch',
    name: 'Update Own Profile',
    method: 'PATCH',
    path: '/auth/profile',
    role: 'all',
    description: 'Update account details (name, email, password) of the logged in user.',
    fields: [
      { name: 'name', label: 'Name (Optional)', type: 'text', default: '' },
      { name: 'email', label: 'Email (Optional)', type: 'email', default: '' },
      { name: 'password', label: 'Password (Optional)', type: 'password', default: '' }
    ]
  },
  {
    id: 'books-list',
    name: 'Search/List Books',
    method: 'GET',
    path: '/books',
    role: 'all',
    description: 'Get all books or search books using query filters.',
    fields: [
      { name: 'title', label: 'Search Title', type: 'text', default: '' },
      { name: 'author', label: 'Search Author', type: 'text', default: '' },
      { name: 'genre', label: 'Search Genre', type: 'text', default: '' },
      { name: 'isbn', label: 'Search ISBN (Exact)', type: 'text', default: '' }
    ]
  },

  // --- BORROWING (MEMBERS) ---
  {
    id: 'borrow-book',
    name: 'Borrow a Book',
    method: 'POST',
    path: '/borrow',
    role: 'member',
    description: 'Borrow a copy of a book using its ID.',
    fields: [
      { name: 'bookId', label: 'Book ID', type: 'text', default: '' }
    ]
  },
  {
    id: 'borrow-history',
    name: 'View Borrow History',
    method: 'GET',
    path: '/borrow',
    role: 'member',
    description: 'View borrowing history (Members view own, Librarians view all).',
    fields: []
  },
  {
    id: 'borrow-return',
    name: 'Return a Book',
    method: 'PATCH',
    path: '/borrow/:id/return',
    role: 'member',
    description: 'Return a borrowed book by specifying the Borrow Transaction ID.',
    fields: [
      { name: 'id', label: 'Borrow Transaction ID', type: 'text', default: '' }
    ]
  },
  {
    id: 'borrow-renew',
    name: 'Renew Borrowing',
    method: 'PATCH',
    path: '/borrow/:id/renew',
    role: 'member',
    description: 'Renew the borrowing period of an active borrow by 14 days.',
    fields: [
      { name: 'id', label: 'Borrow Transaction ID', type: 'text', default: '' }
    ]
  },

  // --- LIBRARIAN ---
  {
    id: 'catalog-add',
    name: 'Add New Book',
    method: 'POST',
    path: '/catalog',
    role: 'librarian',
    description: 'Add a new book to the library catalog.',
    fields: [
      { name: 'title', label: 'Title', type: 'text', default: 'The Hobbit' },
      { name: 'author', label: 'Author', type: 'text', default: 'J.R.R. Tolkien' },
      { name: 'isbn', label: 'ISBN', type: 'text', default: '9780261103344' },
      { name: 'genre', label: 'Genre', type: 'text', default: 'Fantasy' },
      { name: 'totalCopies', label: 'Total Copies', type: 'number', default: 3 }
    ]
  },
  {
    id: 'catalog-update',
    name: 'Update Book Details',
    method: 'PATCH',
    path: '/catalog/:id',
    role: 'librarian',
    description: 'Update details of an existing book catalog record.',
    fields: [
      { name: 'id', label: 'Book ID', type: 'text', default: '' },
      { name: 'title', label: 'Title (Optional)', type: 'text', default: '' },
      { name: 'author', label: 'Author (Optional)', type: 'text', default: '' },
      { name: 'genre', label: 'Genre (Optional)', type: 'text', default: '' },
      { name: 'totalCopies', label: 'Total Copies (Optional)', type: 'number', default: '' }
    ]
  },
  {
    id: 'borrow-overdue',
    name: 'View Overdue Borrowings',
    method: 'GET',
    path: '/borrow/overdue',
    role: 'librarian',
    description: 'View all active borrowings that are past their due dates.',
    fields: []
  },
  {
    id: 'members-list',
    name: 'View All Members',
    method: 'GET',
    path: '/members',
    role: 'librarian',
    description: 'View all registered Members in the database (Librarian/Admin).',
    fields: []
  },

  // --- ADMIN ---
  {
    id: 'catalog-delete',
    name: 'Delete Book',
    method: 'DELETE',
    path: '/catalog/:id',
    role: 'admin',
    description: 'Permanently remove a book from the library catalog.',
    fields: [
      { name: 'id', label: 'Book ID', type: 'text', default: '' }
    ]
  },
  {
    id: 'member-status',
    name: 'Suspend/Activate Member',
    method: 'PATCH',
    path: '/members/:id/status',
    role: 'admin',
    description: 'Suspend or activate a member profile.',
    fields: [
      { name: 'id', label: 'Member ID', type: 'text', default: '' },
      { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Suspended'], default: 'Suspended' }
    ]
  }
];

// Active selected endpoint
let selectedEndpoint = endpoints[0];

// DOM elements
const elAuthStatusBadge = document.getElementById('auth-status-badge');
const elActiveRoleBadge = document.getElementById('active-role-badge');
const elEndpointListContainer = document.getElementById('endpoint-list-container');
const elReqMethod = document.getElementById('req-method');
const elReqPath = document.getElementById('req-path');
const elEndpointDesc = document.getElementById('endpoint-description');
const elFormInputsContainer = document.getElementById('form-inputs-container');
const elEndpointForm = document.getElementById('endpoint-form');
const elTokenTextarea = document.getElementById('token-textarea');
const elResStatusCode = document.getElementById('res-status-code');
const elResStatusText = document.getElementById('res-status-text');
const elResTime = document.getElementById('res-time');
const elResSize = document.getElementById('res-size');
const elResponseCodeBlock = document.getElementById('response-code-block');
const elTestLogsOutput = document.getElementById('test-logs-output');
const elBtnRunAll = document.getElementById('btn-run-all');

const elBtnAuthAdmin = document.getElementById('btn-auth-admin');
const elBtnAuthLibrarian = document.getElementById('btn-auth-librarian');
const elBtnAuthMember = document.getElementById('btn-auth-member');
const elBtnAuthClear = document.getElementById('btn-auth-clear');

const roleTabs = document.querySelectorAll('.role-tab');

// Initialize view
function init() {
  renderEndpointList('all');
  selectEndpoint(endpoints[0]);
  updateAuthUI();
  
  // Setup role tab filters
  roleTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      roleTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderEndpointList(tab.dataset.role);
    });
  });

  // Setup quick auth buttons
  elBtnAuthAdmin.addEventListener('click', () => loginQuick('admin@library.com', 'Admin@1234'));
  elBtnAuthLibrarian.addEventListener('click', () => loginQuick('librarian@library.com', 'Lib@1234'));
  elBtnAuthMember.addEventListener('click', () => loginQuick('john@library.com', 'Member@1234'));
  elBtnAuthClear.addEventListener('click', logout);

  // Sync token manual changes
  elTokenTextarea.addEventListener('input', () => {
    activeToken = elTokenTextarea.value.trim();
    if (activeToken) {
      localStorage.setItem('library_jwt', activeToken);
    } else {
      localStorage.removeItem('library_jwt');
      currentUser = null;
      localStorage.removeItem('library_user');
    }
    updateAuthUI();
  });

  // Form submit handler
  elEndpointForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(elEndpointForm);
    const bodyObj = {};
    const queryParams = {};
    let finalPath = selectedEndpoint.path;

    for (let [key, value] of formData.entries()) {
      if (key === 'id') {
        finalPath = finalPath.replace('/:id', `/${value}`);
      } else if (selectedEndpoint.method === 'GET') {
        if (value) queryParams[key] = value;
      } else {
        if (value !== '') {
          // Parse numbers if applicable
          if (selectedEndpoint.fields.find(f => f.name === key)?.type === 'number') {
            bodyObj[key] = Number(value);
          } else {
            bodyObj[key] = value;
          }
        }
      }
    }

    // Build URL query string if needed
    let url = `${BASE_URL}${finalPath}`;
    const queryKeys = Object.keys(queryParams);
    if (queryKeys.length > 0) {
      const qs = queryKeys.map(k => `${encodeURIComponent(k)}=${encodeURIComponent(queryParams[k])}`).join('&');
      url += `?${qs}`;
    }

    await executeAPIRequest(selectedEndpoint.method, url, bodyObj);
  });

  // E2E runner setup
  elBtnRunAll.addEventListener('click', runE2ETestSuite);
}

// Render the endpoint directory
function renderEndpointList(roleFilter) {
  elEndpointListContainer.innerHTML = '';
  
  const filtered = endpoints.filter(ep => {
    if (roleFilter === 'all') return true;
    return ep.role === roleFilter || ep.role === 'all';
  });

  filtered.forEach(ep => {
    const item = document.createElement('div');
    item.className = `endpoint-item ${selectedEndpoint.id === ep.id ? 'active' : ''}`;
    item.dataset.id = ep.id;
    
    let methodClass = 'method-get';
    if (ep.method === 'POST') methodClass = 'method-post';
    else if (ep.method === 'PATCH') methodClass = 'method-patch';
    else if (ep.method === 'DELETE') methodClass = 'method-delete';

    item.innerHTML = `
      <span class="method-tag ${methodClass}">${ep.method}</span>
      <div class="endpoint-info">
        <span class="endpoint-path">${ep.path}</span>
        <span class="endpoint-label">${ep.name}</span>
      </div>
    `;

    item.addEventListener('click', () => {
      document.querySelectorAll('.endpoint-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      selectEndpoint(ep);
    });

    elEndpointListContainer.appendChild(item);
  });
}

// Select an endpoint to show in constructor
function selectEndpoint(ep) {
  selectedEndpoint = ep;
  
  // Update path/method info
  elReqMethod.textContent = ep.method;
  elReqMethod.className = `method-badge method-${ep.method.toLowerCase()}`;
  elReqPath.textContent = ep.path;
  elEndpointDesc.textContent = ep.description;

  // Render inputs dynamically
  elFormInputsContainer.innerHTML = '';
  ep.fields.forEach(field => {
    const group = document.createElement('div');
    group.className = 'form-group';
    
    let inputHTML = '';
    if (field.type === 'select') {
      inputHTML = `<select name="${field.name}" id="input-${field.name}">
        ${field.options.map(opt => `<option value="${opt}" ${opt === field.default ? 'selected' : ''}>${opt}</option>`).join('')}
      </select>`;
    } else {
      inputHTML = `<input type="${field.type}" name="${field.name}" id="input-${field.name}" value="${field.default}" placeholder="Enter ${field.label.toLowerCase()}...">`;
    }

    group.innerHTML = `
      <label for="input-${field.name}">${field.label}</label>
      ${inputHTML}
    `;
    elFormInputsContainer.appendChild(group);
  });
}

// Update authentication badges and inputs
function updateAuthUI() {
  if (activeToken) {
    elAuthStatusBadge.textContent = 'Authenticated';
    elAuthStatusBadge.className = 'badge badge-authenticated';
    elTokenTextarea.value = activeToken;
    
    if (currentUser) {
      elActiveRoleBadge.textContent = `Role: ${currentUser.role}`;
      elActiveRoleBadge.className = 'badge badge-role';
    } else {
      elActiveRoleBadge.textContent = 'Role: Unknown';
      elActiveRoleBadge.className = 'badge badge-role';
    }
  } else {
    elAuthStatusBadge.textContent = 'Not Authenticated';
    elAuthStatusBadge.className = 'badge badge-unauthenticated';
    elActiveRoleBadge.textContent = 'Role: Guest';
    elActiveRoleBadge.className = 'badge badge-role';
    elTokenTextarea.value = '';
  }
}

// Perform real API request
async function executeAPIRequest(method, url, body = null) {
  const startTime = performance.now();
  
  // Set headers
  const headers = {
    'Content-Type': 'application/json'
  };
  
  if (activeToken) {
    headers['Authorization'] = `Bearer ${activeToken}`;
  }

  const options = {
    method,
    headers
  };

  if (body && Object.keys(body).length > 0 && method !== 'GET') {
    options.body = JSON.stringify(body);
  }

  try {
    elResponseCodeBlock.textContent = 'Executing request...';
    elResStatusCode.className = 'status-code status-idle';
    elResStatusCode.textContent = '...';
    elResStatusText.textContent = 'Pending';

    const response = await fetch(url, options);
    const duration = (performance.now() - startTime).toFixed(0);
    
    const json = await response.json();
    const jsonStr = JSON.stringify(json, null, 2);
    
    // Update response metrics
    elResTime.textContent = `${duration}ms`;
    elResSize.textContent = `${(jsonStr.length / 1024).toFixed(2)} KB`;
    elResStatusCode.textContent = response.status;
    
    if (response.ok) {
      elResStatusCode.className = 'status-code status-success';
      elResStatusText.textContent = 'Success';
    } else {
      elResStatusCode.className = 'status-code status-error';
      elResStatusText.textContent = 'Error';
    }

    elResponseCodeBlock.textContent = jsonStr;
    return { status: response.status, data: json };
  } catch (error) {
    const duration = (performance.now() - startTime).toFixed(0);
    elResTime.textContent = `${duration}ms`;
    elResSize.textContent = '0 KB';
    elResStatusCode.textContent = 'ERR';
    elResStatusCode.className = 'status-code status-error';
    elResStatusText.textContent = 'Network Error';
    elResponseCodeBlock.textContent = JSON.stringify({ error: error.message }, null, 2);
    return { status: 0, data: { error: error.message } };
  }
}

// Log message in E2E dashboard
function logTest(msg, type = 'info') {
  const line = document.createElement('div');
  line.className = `log-line ${type}`;
  line.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  elTestLogsOutput.appendChild(line);
  elTestLogsOutput.scrollTop = elTestLogsOutput.scrollHeight;
}

// Quick Logins
async function loginQuick(email, password) {
  logTest(`Attempting quick login as ${email}...`, 'pending');
  const res = await executeAPIRequest('POST', `${BASE_URL}/auth/login`, { email, password });
  
  if (res.status === 200 && res.data.token) {
    activeToken = res.data.token;
    currentUser = res.data.data.user;
    
    localStorage.setItem('library_jwt', activeToken);
    localStorage.setItem('library_user', JSON.stringify(currentUser));
    
    updateAuthUI();
    logTest(`Successfully logged in as ${currentUser.name} (${currentUser.role})!`, 'success');
  } else {
    logTest(`Login failed: ${res.data.message || 'Unknown error'}`, 'error');
  }
}

// Logout
function logout() {
  activeToken = '';
  currentUser = null;
  localStorage.removeItem('library_jwt');
  localStorage.removeItem('library_user');
  updateAuthUI();
  logTest('Logged out of system.', 'info');
}

// E2E Automated Test Suite running all 14 endpoints
async function runE2ETestSuite() {
  elBtnRunAll.disabled = true;
  elTestLogsOutput.innerHTML = '';
  logTest('🏁 Starting Automated E2E Grading Test Suite...', 'pending');
  
  // Test State Storage
  let memberToken = '';
  let librarianToken = '';
  let adminToken = '';
  
  let newMemberId = '';
  let testBookId = '';
  let testBorrowId = '';

  try {
    // -------------------------------------------------------------
    // 1. POST /api/auth/login - Admin Login
    // -------------------------------------------------------------
    logTest('Testing Endpoint 1/14: POST /api/auth/login (Admin)', 'pending');
    let res = await executeAPIRequest('POST', `${BASE_URL}/auth/login`, {
      email: 'admin@library.com',
      password: 'Admin@1234'
    });
    if (res.status !== 200) throw new Error(`Admin login failed: ${res.data.message}`);
    adminToken = res.data.token;
    logTest('✅ Endpoint 1/14 (POST /api/auth/login) Passed!', 'success');

    // -------------------------------------------------------------
    // 2. POST /api/auth/login - Librarian Login
    // -------------------------------------------------------------
    logTest('Testing Endpoint 2/14: POST /api/auth/login (Librarian)', 'pending');
    res = await executeAPIRequest('POST', `${BASE_URL}/auth/login`, {
      email: 'librarian@library.com',
      password: 'Lib@1234'
    });
    if (res.status !== 200) throw new Error(`Librarian login failed: ${res.data.message}`);
    librarianToken = res.data.token;
    logTest('✅ Endpoint 2/14 (POST /api/auth/login) Passed!', 'success');

    // -------------------------------------------------------------
    // 3. POST /api/auth/register - Member Registration
    // -------------------------------------------------------------
    logTest('Testing Endpoint 3/14: POST /api/auth/register', 'pending');
    // Generate a unique email to avoid duplicates on re-runs
    const randEmail = `member_${Math.floor(Math.random() * 100000)}@library.com`;
    res = await executeAPIRequest('POST', `${BASE_URL}/auth/register`, {
      name: 'Dynamic Member',
      email: randEmail,
      password: 'Member@1234'
    });
    if (res.status !== 201) throw new Error(`Member registration failed: ${res.data.message}`);
    memberToken = res.data.token;
    newMemberId = res.data.data.user._id;
    logTest(`✅ Endpoint 3/14 (POST /api/auth/register) Passed! Created Member: ${randEmail}`, 'success');

    // Make newly registered member the active JWT
    activeToken = memberToken;
    currentUser = res.data.data.user;
    updateAuthUI();

    // -------------------------------------------------------------
    // 4. GET /api/auth/profile - View Profile (Member)
    // -------------------------------------------------------------
    logTest('Testing Endpoint 4/14: GET /api/auth/profile', 'pending');
    res = await executeAPIRequest('GET', `${BASE_URL}/auth/profile`);
    if (res.status !== 200) throw new Error(`Fetch profile failed: ${res.data.message}`);
    logTest('✅ Endpoint 4/14 (GET /api/auth/profile) Passed!', 'success');

    // -------------------------------------------------------------
    // 5. PATCH /api/auth/profile - Update Profile (Member)
    // -------------------------------------------------------------
    logTest('Testing Endpoint 5/14: PATCH /api/auth/profile', 'pending');
    res = await executeAPIRequest('PATCH', `${BASE_URL}/auth/profile`, {
      name: 'Dynamic Member Updated'
    });
    if (res.status !== 200) throw new Error(`Update profile failed: ${res.data.message}`);
    logTest('✅ Endpoint 5/14 (PATCH /api/auth/profile) Passed!', 'success');

    // -------------------------------------------------------------
    // 6. GET /api/books - Search/List all books
    // -------------------------------------------------------------
    logTest('Testing Endpoint 6/14: GET /api/books', 'pending');
    res = await executeAPIRequest('GET', `${BASE_URL}/books?title=Gatsby`);
    if (res.status !== 200) throw new Error(`List books failed: ${res.data.message}`);
    
    // Find a book ID we can borrow
    const gatsbyBook = res.data.data.books.find(b => b.title.includes('Gatsby'));
    if (gatsbyBook) {
      testBookId = gatsbyBook._id;
    } else {
      // Get all books and pick one
      const allBooksRes = await executeAPIRequest('GET', `${BASE_URL}/books`);
      testBookId = allBooksRes.data.data.books[0]._id;
    }
    logTest(`✅ Endpoint 6/14 (GET /api/books) Passed! Picked Book ID: ${testBookId}`, 'success');

    // -------------------------------------------------------------
    // 7. POST /api/borrow - Borrow a book
    // -------------------------------------------------------------
    logTest('Testing Endpoint 7/14: POST /api/borrow', 'pending');
    res = await executeAPIRequest('POST', `${BASE_URL}/borrow`, {
      bookId: testBookId
    });
    if (res.status !== 201) throw new Error(`Borrow book failed: ${res.data.message}`);
    testBorrowId = res.data.data.borrow._id;
    logTest(`✅ Endpoint 7/14 (POST /api/borrow) Passed! Borrow ID: ${testBorrowId}`, 'success');

    // -------------------------------------------------------------
    // 8. GET /api/borrow - View own borrowing history
    // -------------------------------------------------------------
    logTest('Testing Endpoint 8/14: GET /api/borrow', 'pending');
    res = await executeAPIRequest('GET', `${BASE_URL}/borrow`);
    if (res.status !== 200) throw new Error(`Get borrow history failed: ${res.data.message}`);
    logTest('✅ Endpoint 8/14 (GET /api/borrow) Passed!', 'success');

    // -------------------------------------------------------------
    // 9. PATCH /api/borrow/:id/renew - Renew borrowing period
    // -------------------------------------------------------------
    logTest('Testing Endpoint 9/14: PATCH /api/borrow/:id/renew', 'pending');
    res = await executeAPIRequest('PATCH', `${BASE_URL}/borrow/${testBorrowId}/renew`);
    if (res.status !== 200) throw new Error(`Renew borrowing failed: ${res.data.message}`);
    logTest('✅ Endpoint 9/14 (PATCH /api/borrow/:id/renew) Passed!', 'success');

    // -------------------------------------------------------------
    // 10. PATCH /api/borrow/:id/return - Return a borrowed book
    // -------------------------------------------------------------
    logTest('Testing Endpoint 10/14: PATCH /api/borrow/:id/return', 'pending');
    res = await executeAPIRequest('PATCH', `${BASE_URL}/borrow/${testBorrowId}/return`);
    if (res.status !== 200) throw new Error(`Return book failed: ${res.data.message}`);
    logTest('✅ Endpoint 10/14 (PATCH /api/borrow/:id/return) Passed!', 'success');

    // Switch to Librarian auth context
    activeToken = librarianToken;
    currentUser = { role: 'Librarian', name: 'Librarian' };
    updateAuthUI();

    // -------------------------------------------------------------
    // 11. POST /api/catalog - Add a new book (Librarian)
    // -------------------------------------------------------------
    logTest('Testing Endpoint 11/14: POST /api/catalog', 'pending');
    const randIsbn = `ISBN_${Math.floor(Math.random() * 1000000)}`;
    res = await executeAPIRequest('POST', `${BASE_URL}/catalog`, {
      title: 'Vibrant Web Aesthetics',
      author: 'Antigravity Designer',
      isbn: randIsbn,
      genre: 'Design',
      totalCopies: 4
    });
    if (res.status !== 201) throw new Error(`Add catalog book failed: ${res.data.message}`);
    const catalogBookId = res.data.data.book._id;
    logTest(`✅ Endpoint 11/14 (POST /api/catalog) Passed! Created Book ID: ${catalogBookId}`, 'success');

    // -------------------------------------------------------------
    // 12. PATCH /api/catalog/:id - Update book details (Librarian)
    // -------------------------------------------------------------
    logTest('Testing Endpoint 12/14: PATCH /api/catalog/:id', 'pending');
    res = await executeAPIRequest('PATCH', `${BASE_URL}/catalog/${catalogBookId}`, {
      title: 'Vibrant Web Aesthetics (Revised)'
    });
    if (res.status !== 200) throw new Error(`Update catalog book failed: ${res.data.message}`);
    logTest('✅ Endpoint 12/14 (PATCH /api/catalog/:id) Passed!', 'success');

    // -------------------------------------------------------------
    // 13. GET /api/borrow/overdue - View all overdue borrowings (Librarian)
    // -------------------------------------------------------------
    logTest('Testing Endpoint 13/14: GET /api/borrow/overdue', 'pending');
    res = await executeAPIRequest('GET', `${BASE_URL}/borrow/overdue`);
    if (res.status !== 200) throw new Error(`View overdue failed: ${res.data.message}`);
    logTest(`✅ Endpoint 13/14 (GET /api/borrow/overdue) Passed! Overdue items: ${res.data.results}`, 'success');

    // -------------------------------------------------------------
    // 14. GET /api/members - View all members (Librarian)
    // -------------------------------------------------------------
    logTest('Testing Endpoint 14/14: GET /api/members', 'pending');
    res = await executeAPIRequest('GET', `${BASE_URL}/members`);
    if (res.status !== 200) throw new Error(`View members failed: ${res.data.message}`);
    logTest(`✅ Endpoint 14/14 (GET /api/members) Passed! Total members found: ${res.data.results}`, 'success');

    // Switch to Admin auth context
    activeToken = adminToken;
    currentUser = { role: 'Admin', name: 'Admin' };
    updateAuthUI();

    // -------------------------------------------------------------
    // 15. PATCH /api/members/:id/status - Suspend/Activate Member (Admin)
    // -------------------------------------------------------------
    logTest('Testing Admin Feature: PATCH /api/members/:id/status', 'pending');
    res = await executeAPIRequest('PATCH', `${BASE_URL}/members/${newMemberId}/status`, {
      status: 'Suspended'
    });
    if (res.status !== 200) throw new Error(`Suspend member failed: ${res.data.message}`);
    logTest(`✅ Admin Endpoint (PATCH /api/members/:id/status) Passed! Suspended Member ID: ${newMemberId}`, 'success');

    // -------------------------------------------------------------
    // 16. DELETE /api/catalog/:id - Delete book (Admin)
    // -------------------------------------------------------------
    logTest('Testing Admin Feature: DELETE /api/catalog/:id', 'pending');
    res = await executeAPIRequest('DELETE', `${BASE_URL}/catalog/${catalogBookId}`);
    if (res.status !== 200) throw new Error(`Delete book failed: ${res.data.message}`);
    logTest(`✅ Admin Endpoint (DELETE /api/catalog/:id) Passed! Deleted Book ID: ${catalogBookId}`, 'success');

    // Done!
    logTest('🏆 ALL ENDPOINTS TESTED SUCCESSFULLY! E2E grading validation has passed.', 'success');
  } catch (error) {
    logTest(`❌ E2E Run Interrupted: ${error.message}`, 'error');
  } finally {
    elBtnRunAll.disabled = false;
  }
}

// Start app on page load
window.addEventListener('DOMContentLoaded', init);
