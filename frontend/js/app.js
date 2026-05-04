// ===== CONFIG =====
const API_BASE = "https://taskflow-35zp.onrender.com/api"


let currentFilter = 'all';
let currentSort = 'createdAt';
let searchQuery = '';
let searchTimer = null;

// ===== HELPERS =====
const getToken = () => localStorage.getItem('tf_token');
const getUser = () => JSON.parse(localStorage.getItem('tf_user') || 'null');

const setAuth = (token, user) => {
  localStorage.setItem('tf_token', token);
  localStorage.setItem('tf_user', JSON.stringify(user));
};

const clearAuth = () => {
  localStorage.removeItem('tf_token');
  localStorage.removeItem('tf_user');
};

const apiRequest = async (path, method = 'GET', body = null) => {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${API_BASE}${path}`, opts);
  return res.json();
};

const showMessage = (elId, msg, type = 'error') => {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = msg;
  el.className = `auth-message ${type}`;
  el.classList.remove('hidden');
};

const hideMessage = (elId) => {
  const el = document.getElementById(elId);
  if (el) el.classList.add('hidden');
};

let toastTimer;
const showToast = (msg, type = 'success') => {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = `toast ${type}`;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 3000);
};

// ===== AUTH TAB SWITCH =====
const switchTab = (tab) => {
  document.getElementById('form-login').classList.toggle('hidden', tab !== 'login');
  document.getElementById('form-signup').classList.toggle('hidden', tab !== 'signup');
  document.getElementById('tab-login').classList.toggle('active', tab === 'login');
  document.getElementById('tab-signup').classList.toggle('active', tab === 'signup');
  hideMessage('auth-message');
};

// ===== AUTH HANDLERS =====
const handleLogin = async () => {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  if (!email || !password) return showMessage('auth-message', 'Please fill in all fields.');

  const btn = document.querySelector('#form-login .btn-primary');
  btn.textContent = 'Signing in...';
  btn.disabled = true;

  const data = await apiRequest('/auth/login', 'POST', { email, password });
  btn.innerHTML = '<span>Sign In</span> <span class="btn-arrow">→</span>';
  btn.disabled = false;

  if (!data.success) return showMessage('auth-message', data.message || 'Login failed');
  setAuth(data.token, data.user);
  initApp();
};

const handleSignup = async () => {
  const name = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const password = document.getElementById('signup-password').value;

  if (!name || !email || !password) return showMessage('auth-message', 'Please fill in all fields.');
  if (password.length < 6) return showMessage('auth-message', 'Password must be at least 6 characters.');

  const btn = document.querySelector('#form-signup .btn-primary');
  btn.textContent = 'Creating account...';
  btn.disabled = true;

  const data = await apiRequest('/auth/signup', 'POST', { name, email, password });
  btn.innerHTML = '<span>Create Account</span> <span class="btn-arrow">→</span>';
  btn.disabled = false;

  if (!data.success) {
    const msg = data.errors ? data.errors[0].msg : (data.message || 'Signup failed');
    return showMessage('auth-message', msg);
  }
  setAuth(data.token, data.user);
  initApp();
};

const handleLogout = () => {
  clearAuth();
  document.getElementById('app-section').classList.add('hidden');
  document.getElementById('auth-section').classList.remove('hidden');
  switchTab('login');
};

// ===== APP INIT =====
const initApp = () => {
  const user = getUser();
  if (!user || !getToken()) return;

  document.getElementById('auth-section').classList.add('hidden');
  document.getElementById('app-section').classList.remove('hidden');

  document.getElementById('user-name').textContent = user.name;
  document.getElementById('user-email').textContent = user.email;
  document.getElementById('user-avatar').textContent = user.name.charAt(0).toUpperCase();

  currentFilter = 'all';
  currentSort = 'createdAt';
  searchQuery = '';
  document.getElementById('search-input').value = '';
  fetchTasks();
};

// ===== FILTER & SORT =====
const filterTasks = (filter, btn) => {
  currentFilter = filter;
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  const titles = { all: 'All Tasks', todo: 'To Do', 'in-progress': 'In Progress', completed: 'Completed' };
  const subs = { all: 'Manage your work efficiently', todo: 'Tasks waiting to be started', 'in-progress': 'Currently working on', completed: 'Tasks you have finished' };
  document.getElementById('page-title').textContent = titles[filter];
  document.getElementById('page-sub').textContent = subs[filter];

  fetchTasks();
};

const setSortAndFetch = (sort, btn) => {
  currentSort = sort;
  document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  fetchTasks();
};

const searchTasks = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    searchQuery = document.getElementById('search-input').value.trim();
    fetchTasks();
  }, 300);
};

// ===== FETCH TASKS =====
const fetchTasks = async () => {
  const params = new URLSearchParams({ sort: currentSort });
  if (currentFilter !== 'all') params.append('status', currentFilter);
  if (searchQuery) params.append('search', searchQuery);

  const data = await apiRequest(`/tasks?${params.toString()}`);
  if (!data.success) {
    if (data.message && data.message.includes('authorized')) return handleLogout();
    return showToast('Failed to load tasks', 'error');
  }

  renderTasks(data.tasks);
  updateStats(data.stats);
};

// ===== RENDER TASKS =====
const renderTasks = (tasks) => {
  const container = document.getElementById('tasks-container');

  if (!tasks.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📭</div>
        <h3>No tasks found</h3>
        <p>${searchQuery ? 'Try a different search term' : 'Click "+ New Task" to get started'}</p>
      </div>`;
    return;
  }

  container.innerHTML = tasks.map(task => {
    const statusBadge = {
      'todo': '<span class="badge badge-todo">To Do</span>',
      'in-progress': '<span class="badge badge-inprogress">In Progress</span>',
      'completed': '<span class="badge badge-completed">Completed</span>'
    }[task.status];

    const priorityBadge = {
      'high': '<span class="badge badge-high">🔴 High</span>',
      'medium': '<span class="badge badge-medium">🟡 Medium</span>',
      'low': '<span class="badge badge-low">🟢 Low</span>'
    }[task.priority];

    let dueHtml = '';
    if (task.dueDate) {
      const due = new Date(task.dueDate);
      const now = new Date();
      const overdue = due < now && task.status !== 'completed';
      const fmt = due.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      dueHtml = `<span class="task-due ${overdue ? 'overdue' : ''}">📅 ${fmt}${overdue ? ' ⚠️' : ''}</span>`;
    }

    return `
      <div class="task-card priority-${task.priority} ${task.status === 'completed' ? 'completed' : ''}" id="card-${task._id}">
        <div class="task-card-header">
          <div class="task-title">${escapeHtml(task.title)}</div>
          <div class="task-actions">
            <button class="task-btn" onclick="openEditModal('${task._id}')" title="Edit">✏️</button>
            <button class="task-btn del" onclick="deleteTask('${task._id}')" title="Delete">🗑</button>
          </div>
        </div>
        ${task.description ? `<div class="task-desc">${escapeHtml(task.description)}</div>` : ''}
        <div class="task-meta">
          ${statusBadge}
          ${priorityBadge}
          ${task.category !== 'General' ? `<span class="task-category">${escapeHtml(task.category)}</span>` : ''}
          ${dueHtml}
        </div>
      </div>`;
  }).join('');
};

const escapeHtml = (str) => {
  if (!str) return '';
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
};

// ===== UPDATE STATS =====
const updateStats = (stats) => {
  if (!stats) return;
  document.getElementById('badge-all').textContent = stats.total;
  document.getElementById('badge-todo').textContent = stats.todo;
  document.getElementById('badge-inprogress').textContent = stats.inProgress;
  document.getElementById('badge-completed').textContent = stats.completed;

  const rate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
  document.getElementById('completion-rate').textContent = `${rate}%`;
  document.getElementById('progress-fill').style.width = `${rate}%`;
};

// ===== MODAL =====
const openModal = () => {
  document.getElementById('task-id').value = '';
  document.getElementById('task-title').value = '';
  document.getElementById('task-desc').value = '';
  document.getElementById('task-status').value = 'todo';
  document.getElementById('task-priority').value = 'medium';
  document.getElementById('task-category').value = '';
  document.getElementById('task-duedate').value = '';
  document.getElementById('modal-title').textContent = 'New Task';
  hideMessage('modal-message');
  document.getElementById('task-modal').classList.remove('hidden');
  document.getElementById('task-title').focus();
};

const openEditModal = async (id) => {
  const data = await apiRequest(`/tasks/${id}`);
  if (!data.success) return showToast('Could not load task', 'error');

  const t = data.task;
  document.getElementById('task-id').value = t._id;
  document.getElementById('task-title').value = t.title;
  document.getElementById('task-desc').value = t.description || '';
  document.getElementById('task-status').value = t.status;
  document.getElementById('task-priority').value = t.priority;
  document.getElementById('task-category').value = t.category || '';
  document.getElementById('task-duedate').value = t.dueDate ? t.dueDate.split('T')[0] : '';
  document.getElementById('modal-title').textContent = 'Edit Task';
  hideMessage('modal-message');
  document.getElementById('task-modal').classList.remove('hidden');
  document.getElementById('task-title').focus();
};

const closeModal = () => {
  document.getElementById('task-modal').classList.add('hidden');
};

const closeModalOnOverlay = (e) => {
  if (e.target === document.getElementById('task-modal')) closeModal();
};

const saveTask = async () => {
  const id = document.getElementById('task-id').value;
  const title = document.getElementById('task-title').value.trim();

  if (!title) return showMessage('modal-message', 'Task title is required.');

  const body = {
    title,
    description: document.getElementById('task-desc').value.trim(),
    status: document.getElementById('task-status').value,
    priority: document.getElementById('task-priority').value,
    category: document.getElementById('task-category').value.trim() || 'General',
    dueDate: document.getElementById('task-duedate').value || null
  };

  const saveBtn = document.querySelector('.modal-actions .btn-primary');
  saveBtn.textContent = 'Saving...';
  saveBtn.disabled = true;

  const data = id
    ? await apiRequest(`/tasks/${id}`, 'PUT', body)
    : await apiRequest('/tasks', 'POST', body);

  saveBtn.textContent = 'Save Task';
  saveBtn.disabled = false;

  if (!data.success) return showMessage('modal-message', data.errors?.[0]?.msg || data.message || 'Failed to save task.');

  closeModal();
  fetchTasks();
  showToast(id ? '✅ Task updated!' : '✅ Task created!');
};

const deleteTask = async (id) => {
  if (!confirm('Delete this task?')) return;
  const data = await apiRequest(`/tasks/${id}`, 'DELETE');
  if (!data.success) return showToast('Delete failed', 'error');
  fetchTasks();
  showToast('🗑 Task deleted');
};

const clearCompleted = async () => {
  if (!confirm('Delete all completed tasks?')) return;
  const data = await apiRequest('/tasks', 'DELETE');
  if (!data.success) return showToast('Failed to clear completed tasks', 'error');
  fetchTasks();
  showToast(`🗑 ${data.message}`);
};

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
  if (e.key === 'n' && !e.ctrlKey && !e.metaKey && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
    if (!document.getElementById('app-section').classList.contains('hidden')) openModal();
  }
});

// ===== BOOT =====
window.addEventListener('DOMContentLoaded', () => {
  if (getToken() && getUser()) {
    initApp();
  }
});
