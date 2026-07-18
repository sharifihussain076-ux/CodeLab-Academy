'use strict';

/*
  JAVASCRIPT PRACTICAL EXAM SOLUTION
  Plain JavaScript only: arrays, DOM selection, event listeners, classList,
  template literals, functions, and localStorage.
*/

const starterTasks = [
  { id: 1, title: 'Review DOM event listeners', priority: 'high', category: 'Study', completed: false },
  { id: 2, title: 'Prepare product filtering exercise', priority: 'medium', category: 'Project', completed: true },
  { id: 3, title: 'Read about localStorage', priority: 'low', category: 'Study', completed: false },
  { id: 4, title: 'Meet project team at 2:00 PM', priority: 'medium', category: 'Meeting', completed: false }
];

const starterProducts = [
  { id: 1, name: 'JavaScript Essentials', category: 'Development', price: 24, icon: 'JS', a: '#1d4ed8', b: '#0f766e', description: 'A practical guide to variables, functions, arrays, events, and DOM manipulation.' },
  { id: 2, name: 'UI Component Kit', category: 'Design', price: 18, icon: 'UI', a: '#7c3aed', b: '#db2777', description: 'Reusable interface cards, buttons, forms, alerts, and dashboard components.' },
  { id: 3, name: 'Focus Planner Pro', category: 'Productivity', price: 12, icon: String.fromCharCode(10003), a: '#ea580c', b: '#f59e0b', description: 'A planning toolkit for weekly goals, time blocks, and assignment deadlines.' },
  { id: 4, name: 'Advanced DOM Projects', category: 'Development', price: 32, icon: '</>', a: '#0f766e', b: '#16a34a', description: 'Build modals, tabs, filters, carts, validation, and interactive dashboards.' },
  { id: 5, name: 'Design System Starter', category: 'Design', price: 28, icon: 'DS', a: '#be123c', b: '#7c3aed', description: 'Typography, spacing, color tokens, responsive layouts, and component rules.' },
  { id: 6, name: 'Study Sprint Board', category: 'Productivity', price: 15, icon: String.fromCharCode(9889), a: '#0369a1', b: '#1d4ed8', description: 'Organize study sprints and track progress through simple visual boards.' }
];

const storageKeys = {
  tasks: 'codelab.tasks',
  cart: 'codelab.cart',
  theme: 'codelab.theme'
};

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : cloneData(fallback);
  } catch (error) {
    return cloneData(fallback);
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    /* Storage can be unavailable in some browser privacy modes. */
  }
}

function readTextStorage(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback;
  } catch (error) {
    return fallback;
  }
}

function writeTextStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    /* Storage can be unavailable in some browser privacy modes. */
  }
}

function escapeHTML(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function normaliseText(value) {
  return String(value || '').trim().toLowerCase();
}

function titleCase(value) {
  const text = String(value || '');
  return text ? text.charAt(0).toUpperCase() + text.slice(1).toLowerCase() : '';
}

function formatMoney(value) {
  return `$${Number(value || 0).toFixed(0)}`;
}

let toastTimer = 0;

function showToast(message) {
  const toast = $('#toast');
  if (!toast) return;

  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('show');

  toastTimer = window.setTimeout(() => {
    toast.classList.remove('show');
  }, 2300);
}

function initialiseTheme() {
  const savedTheme = readTextStorage(storageKeys.theme, 'light');
  const themeButtons = $$('.theme-toggle');

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.body.classList.toggle('dark', isDark);
    themeButtons.forEach((button) => {
      button.textContent = isDark ? String.fromCharCode(9788) : String.fromCharCode(9680);
      button.setAttribute('aria-pressed', String(isDark));
      button.title = isDark ? 'Switch to light theme' : 'Switch to dark theme';
    });
  }

  applyTheme(savedTheme);

  themeButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const nextTheme = document.body.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(nextTheme);
      writeTextStorage(storageKeys.theme, nextTheme);
    });
  });
}

function initialiseTasks() {
  const taskForm = $('#taskForm');
  const taskTitle = $('#taskTitle');
  const taskPriority = $('#taskPriority');
  const taskCategory = $('#taskCategory');
  const taskSearch = $('#taskSearch');
  const statusFilter = $('#statusFilter');
  const taskList = $('#taskList');
  const clearCompleted = $('#clearCompleted');

  if (!taskForm || !taskList) return;

  const savedTasks = readStorage(storageKeys.tasks, starterTasks);
  let tasks = Array.isArray(savedTasks) ? savedTasks : cloneData(starterTasks);

  function saveTasks() {
    writeStorage(storageKeys.tasks, tasks);
  }

  function nextTaskId() {
    return tasks.reduce((maxId, task) => Math.max(maxId, Number(task.id) || 0), 0) + 1;
  }

  function visibleTasks() {
    const searchTerm = normaliseText(taskSearch.value);
    const status = statusFilter.value;

    return tasks.filter((task) => {
      const matchesSearch = !searchTerm
        || normaliseText(task.title).includes(searchTerm)
        || normaliseText(task.category).includes(searchTerm);
      const matchesStatus = status === 'all'
        || (status === 'completed' && task.completed)
        || (status === 'pending' && !task.completed);

      return matchesSearch && matchesStatus;
    });
  }

  function updateTaskStats() {
    const total = tasks.length;
    const completed = tasks.filter((task) => task.completed).length;
    const pending = total - completed;
    const rate = total ? Math.round((completed / total) * 100) : 0;

    $('#totalCount').textContent = total;
    $('#completedCount').textContent = completed;
    $('#pendingCount').textContent = pending;
    $('#completionRate').textContent = `${rate}%`;
    clearCompleted.disabled = completed === 0;
  }

  function renderTasks() {
    const list = visibleTasks();

    taskList.innerHTML = list.length
      ? list.map((task) => `
        <li class="task-item ${task.completed ? 'done' : ''}" data-id="${task.id}">
          <button class="check-btn" type="button" aria-label="${task.completed ? 'Mark task pending' : 'Mark task completed'}">${task.completed ? '&#10003;' : ''}</button>
          <div>
            <div class="task-title">${escapeHTML(task.title)}</div>
            <div class="task-meta">
              <span class="badge ${escapeHTML(task.priority)}">${titleCase(task.priority)} priority</span>
              <span>${escapeHTML(task.category)}</span>
            </div>
          </div>
          <div class="task-actions">
            <button class="icon-btn delete-task" type="button" aria-label="Delete task">x</button>
          </div>
        </li>
      `).join('')
      : '<li class="empty-state">No tasks match the current filters.</li>';

    updateTaskStats();
  }

  function setTodayLabels() {
    const todayLabel = $('#todayLabel');
    const dateLabel = $('#dateLabel');
    const today = new Date();

    if (todayLabel) {
      todayLabel.textContent = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(today);
    }

    if (dateLabel) {
      dateLabel.textContent = new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(today);
    }
  }

  taskForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const title = taskTitle.value.trim();
    if (!title) {
      showToast('Please enter a task title.');
      taskTitle.focus();
      return;
    }

    tasks.unshift({
      id: nextTaskId(),
      title,
      priority: taskPriority.value,
      category: taskCategory.value,
      completed: false
    });

    saveTasks();
    taskForm.reset();
    renderTasks();
    taskTitle.focus();
    showToast('Task added.');
  });

  taskList.addEventListener('click', (event) => {
    const item = event.target.closest('.task-item');
    if (!item) return;

    const taskId = Number(item.dataset.id);
    const task = tasks.find((entry) => entry.id === taskId);
    if (!task) return;

    if (event.target.closest('.check-btn')) {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
      showToast(task.completed ? 'Task marked completed.' : 'Task marked pending.');
      return;
    }

    if (event.target.closest('.delete-task')) {
      tasks = tasks.filter((entry) => entry.id !== taskId);
      saveTasks();
      renderTasks();
      showToast('Task deleted.');
    }
  });

  taskSearch.addEventListener('input', renderTasks);
  statusFilter.addEventListener('change', renderTasks);

  clearCompleted.addEventListener('click', () => {
    const completedCount = tasks.filter((task) => task.completed).length;
    if (!completedCount) {
      showToast('There are no completed tasks to clear.');
      return;
    }

    tasks = tasks.filter((task) => !task.completed);
    saveTasks();
    renderTasks();
    showToast(`${completedCount} completed task${completedCount === 1 ? '' : 's'} cleared.`);
  });

  setTodayLabels();
  renderTasks();
}

function initialiseProducts() {
  const productGrid = $('#productGrid');
  const productSearch = $('#productSearch');
  const categoryFilter = $('#categoryFilter');
  const sortProducts = $('#sortProducts');
  const visibleCount = $('#visibleCount');
  const overlay = $('#overlay');
  const productModal = $('#productModal');
  const modalBody = $('#modalBody');
  const closeModal = $('#closeModal');
  const openCart = $('#openCart');
  const closeCart = $('#closeCart');
  const cartDrawer = $('#cartDrawer');
  const cartItems = $('#cartItems');
  const cartCount = $('#cartCount');
  const cartTotal = $('#cartTotal');
  const checkoutBtn = $('#checkoutBtn');

  if (!productGrid) return;

  const savedCart = readStorage(storageKeys.cart, []);
  let cart = (Array.isArray(savedCart) ? savedCart : [])
    .filter((item) => starterProducts.some((product) => product.id === Number(item.id)))
    .map((item) => ({ id: Number(item.id), quantity: Math.max(1, Number(item.quantity) || 1) }));

  function productById(id) {
    return starterProducts.find((product) => product.id === Number(id));
  }

  function saveCart() {
    writeStorage(storageKeys.cart, cart);
  }

  function filteredProducts() {
    const searchTerm = normaliseText(productSearch.value);
    const category = categoryFilter.value;
    const sortMode = sortProducts.value;

    const products = starterProducts.filter((product) => {
      const matchesSearch = !searchTerm
        || normaliseText(product.name).includes(searchTerm)
        || normaliseText(product.description).includes(searchTerm);
      const matchesCategory = category === 'all' || product.category === category;
      return matchesSearch && matchesCategory;
    });

    if (sortMode === 'price-low') {
      return products.sort((a, b) => a.price - b.price);
    }

    if (sortMode === 'price-high') {
      return products.sort((a, b) => b.price - a.price);
    }

    if (sortMode === 'name') {
      return products.sort((a, b) => a.name.localeCompare(b.name));
    }

    return products;
  }

  function renderProducts() {
    const products = filteredProducts();

    visibleCount.textContent = `${products.length} item${products.length === 1 ? '' : 's'}`;

    productGrid.innerHTML = products.length
      ? products.map((product) => `
        <article class="panel product-card" style="--product-a: ${product.a}; --product-b: ${product.b};">
          <div class="product-art">
            <div class="product-icon">${escapeHTML(product.icon)}</div>
            <small>${escapeHTML(product.category)}</small>
          </div>
          <div class="product-content">
            <h3>${escapeHTML(product.name)}</h3>
            <p>${escapeHTML(product.description)}</p>
            <div class="product-bottom">
              <div class="price"><strong>${formatMoney(product.price)}</strong> <span>one-time</span></div>
              <div class="product-buttons">
                <button class="btn btn-outline btn-small view-product" type="button" data-id="${product.id}">View</button>
                <button class="btn btn-primary btn-small add-product" type="button" data-id="${product.id}">Add</button>
              </div>
            </div>
          </div>
        </article>
      `).join('')
      : '<div class="panel empty-state">No products match the current filters.</div>';
  }

  function renderCart() {
    const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => {
      const product = productById(item.id);
      return product ? sum + product.price * item.quantity : sum;
    }, 0);

    cartCount.textContent = totalQuantity;
    cartTotal.textContent = formatMoney(totalPrice);
    checkoutBtn.disabled = cart.length === 0;

    cartItems.innerHTML = cart.length
      ? cart.map((item) => {
        const product = productById(item.id);
        if (!product) return '';

        return `
          <div class="cart-item" data-id="${item.id}">
            <div>
              <strong>${escapeHTML(product.name)}</strong>
              <small>${formatMoney(product.price)} each</small>
              <div class="qty" aria-label="Quantity controls">
                <button class="decrease-cart" type="button" aria-label="Decrease quantity">-</button>
                <span>${item.quantity}</span>
                <button class="increase-cart" type="button" aria-label="Increase quantity">+</button>
              </div>
            </div>
            <div>
              <strong>${formatMoney(product.price * item.quantity)}</strong>
              <button class="icon-btn remove-cart" type="button" aria-label="Remove from cart">x</button>
            </div>
          </div>
        `;
      }).join('')
      : '<div class="empty-state">Your cart is empty.</div>';
  }

  function addToCart(id) {
    const product = productById(id);
    if (!product) return;

    const existingItem = cart.find((item) => item.id === product.id);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ id: product.id, quantity: 1 });
    }

    saveCart();
    renderCart();
    showToast(`${product.name} added to cart.`);
  }

  function openProductModal(id) {
    const product = productById(id);
    if (!product || !productModal || !modalBody || !overlay) return;

    modalBody.innerHTML = `
      <div class="modal-product" style="--product-a: ${product.a}; --product-b: ${product.b};">
        <div class="modal-art">${escapeHTML(product.icon)}</div>
        <div>
          <span class="badge">${escapeHTML(product.category)}</span>
          <h3>${escapeHTML(product.name)}</h3>
          <p class="helper">${escapeHTML(product.description)}</p>
          <div class="price"><strong>${formatMoney(product.price)}</strong> <span>one-time</span></div>
          <button class="btn btn-primary add-modal-product" type="button" data-id="${product.id}">Add to Cart</button>
        </div>
      </div>
    `;

    overlay.classList.add('show');
    productModal.classList.add('show');
  }

  function closeProductModal() {
    if (productModal) productModal.classList.remove('show');
    if (overlay && !cartDrawer.classList.contains('show')) overlay.classList.remove('show');
  }

  function openCartDrawer() {
    overlay.classList.add('show');
    cartDrawer.classList.add('show');
  }

  function closeCartDrawer() {
    cartDrawer.classList.remove('show');
    if (!productModal.classList.contains('show')) overlay.classList.remove('show');
  }

  function closeProductLayers() {
    closeProductModal();
    closeCartDrawer();
    overlay.classList.remove('show');
  }

  productSearch.addEventListener('input', renderProducts);
  categoryFilter.addEventListener('change', renderProducts);
  sortProducts.addEventListener('change', renderProducts);

  productGrid.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-id]');
    if (!button) return;

    if (button.classList.contains('view-product')) {
      openProductModal(button.dataset.id);
    }

    if (button.classList.contains('add-product')) {
      addToCart(button.dataset.id);
    }
  });

  modalBody.addEventListener('click', (event) => {
    const button = event.target.closest('.add-modal-product');
    if (!button) return;
    addToCart(button.dataset.id);
  });

  cartItems.addEventListener('click', (event) => {
    const item = event.target.closest('.cart-item');
    if (!item) return;

    const cartEntry = cart.find((entry) => entry.id === Number(item.dataset.id));
    if (!cartEntry) return;

    if (event.target.closest('.increase-cart')) {
      cartEntry.quantity += 1;
      saveCart();
      renderCart();
    }

    if (event.target.closest('.decrease-cart')) {
      cartEntry.quantity -= 1;
      if (cartEntry.quantity <= 0) {
        cart = cart.filter((entry) => entry.id !== cartEntry.id);
      }
      saveCart();
      renderCart();
    }

    if (event.target.closest('.remove-cart')) {
      cart = cart.filter((entry) => entry.id !== cartEntry.id);
      saveCart();
      renderCart();
      showToast('Product removed from cart.');
    }
  });

  openCart.addEventListener('click', openCartDrawer);
  closeCart.addEventListener('click', closeCartDrawer);
  closeModal.addEventListener('click', closeProductModal);
  overlay.addEventListener('click', closeProductLayers);

  checkoutBtn.addEventListener('click', () => {
    showToast(cart.length ? 'Checkout is ready for your cart.' : 'Your cart is empty.');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeProductLayers();
  });

  renderProducts();
  renderCart();
}

function initialiseRegistration() {
  const form = $('#registrationForm');
  const fullName = $('#fullName');
  const email = $('#email');
  const password = $('#password');
  const role = $('#role');
  const bio = $('#bio');
  const terms = $('#terms');
  const togglePassword = $('#togglePassword');
  const strengthBar = $('#strengthBar');
  const strengthText = $('#strengthText');
  const bioCount = $('#bioCount');
  const formStatus = $('#formStatus');
  const validFieldCount = $('#validFieldCount');
  const previewAvatar = $('#previewAvatar');
  const previewName = $('#previewName');
  const previewRole = $('#previewRole');
  const previewEmail = $('#previewEmail');
  const previewBio = $('#previewBio');
  const overlay = $('#overlay');
  const successModal = $('#successModal');
  const successMessage = $('#successMessage');
  const closeSuccess = $('#closeSuccess');

  if (!form) return;

  const touched = {
    fullName: false,
    email: false,
    password: false,
    role: false,
    bio: false,
    terms: false
  };

  const termsError = document.createElement('small');
  termsError.className = 'error-text';
  terms.closest('label').insertAdjacentElement('afterend', termsError);

  function fieldElement(name) {
    return $(`.field[data-field="${name}"]`);
  }

  function setFieldMessage(name, message) {
    const field = fieldElement(name);
    if (!field) return;

    const errorText = $('.error-text', field);
    field.classList.toggle('invalid', Boolean(message));
    if (errorText) errorText.textContent = message;
  }

  function initialsFromName(name) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'ST';
    return parts.slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('');
  }

  function updatePreview() {
    const nameValue = fullName.value.trim();
    const emailValue = email.value.trim();
    const roleValue = role.value;
    const bioValue = bio.value.trim();

    previewName.textContent = nameValue || 'Student Name';
    previewAvatar.textContent = initialsFromName(nameValue);
    previewEmail.textContent = emailValue || 'student@example.com';
    previewRole.textContent = roleValue || 'Selected role';
    previewBio.textContent = bioValue || 'Your biography will appear here while you type.';
    bioCount.textContent = bio.value.length;
  }

  function passwordStrength(value) {
    if (!value) {
      return { label: 'none', width: '0%', color: '#dc2626' };
    }

    let score = 0;
    if (value.length >= 8) score += 1;
    if (/[A-Za-z]/.test(value) && /\d/.test(value)) score += 1;
    if (/[^A-Za-z0-9]/.test(value)) score += 1;
    if (value.length >= 12) score += 1;

    if (score <= 1) {
      return { label: 'weak', width: '33%', color: '#dc2626' };
    }

    if (score <= 3) {
      return { label: 'medium', width: '66%', color: '#f59e0b' };
    }

    return { label: 'strong', width: '100%', color: '#15803d' };
  }

  function updatePasswordStrength() {
    const strength = passwordStrength(password.value);
    strengthBar.style.width = strength.width;
    strengthBar.style.background = strength.color;
    strengthText.textContent = `Password strength: ${strength.label}`;
  }

  function validationResults() {
    const nameValue = fullName.value.trim();
    const emailValue = email.value.trim();
    const passwordValue = password.value;
    const bioValue = bio.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

    return {
      fullName: {
        valid: nameValue.length >= 3,
        message: 'Enter at least 3 characters.'
      },
      email: {
        valid: emailPattern.test(emailValue),
        message: 'Enter a valid email address.'
      },
      password: {
        valid: passwordPattern.test(passwordValue),
        message: 'Use 8+ characters with letters and numbers.'
      },
      role: {
        valid: Boolean(role.value),
        message: 'Select a role.'
      },
      bio: {
        valid: bioValue.length >= 20 && bioValue.length <= 120,
        message: bioValue.length > 120 ? 'Keep the biography within 120 characters.' : 'Write at least 20 characters.'
      }
    };
  }

  function validateForm(showAllMessages = false) {
    const results = validationResults();

    Object.entries(results).forEach(([name, result]) => {
      const shouldShow = showAllMessages || touched[name];
      setFieldMessage(name, !result.valid && shouldShow ? result.message : '');
    });

    const validCount = Object.values(results).filter((result) => result.valid).length;
    const fieldsAreValid = validCount === Object.keys(results).length;
    const termsAreValid = terms.checked;

    validFieldCount.textContent = `${validCount} of ${Object.keys(results).length} fields valid`;
    formStatus.textContent = fieldsAreValid && termsAreValid ? 'Complete' : 'Incomplete';
    termsError.textContent = !termsAreValid && (showAllMessages || touched.terms)
      ? 'Please confirm the information checkbox.'
      : '';

    return fieldsAreValid && termsAreValid;
  }

  function openSuccessModal() {
    const nameValue = fullName.value.trim();
    const roleValue = role.value;
    successMessage.textContent = `${nameValue}, your ${roleValue} profile is ready.`;
    overlay.classList.add('show');
    successModal.classList.add('show');
  }

  function closeSuccessModal() {
    overlay.classList.remove('show');
    successModal.classList.remove('show');
  }

  [fullName, email, password, role, bio].forEach((input) => {
    input.addEventListener('input', () => {
      touched[input.id] = true;
      updatePreview();
      updatePasswordStrength();
      validateForm(false);
    });

    input.addEventListener('blur', () => {
      touched[input.id] = true;
      validateForm(false);
    });
  });

  role.addEventListener('change', () => {
    touched.role = true;
    updatePreview();
    validateForm(false);
  });

  terms.addEventListener('change', () => {
    touched.terms = true;
    validateForm(false);
  });

  togglePassword.addEventListener('click', () => {
    const shouldShow = password.type === 'password';
    password.type = shouldShow ? 'text' : 'password';
    togglePassword.textContent = shouldShow ? 'Hide' : 'Show';
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    Object.keys(touched).forEach((key) => {
      touched[key] = true;
    });

    updatePreview();
    updatePasswordStrength();

    if (!validateForm(true)) {
      showToast(terms.checked ? 'Please fix the highlighted fields.' : 'Please confirm the information checkbox.');
      return;
    }

    openSuccessModal();
  });

  closeSuccess.addEventListener('click', closeSuccessModal);
  overlay.addEventListener('click', closeSuccessModal);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeSuccessModal();
  });

  updatePreview();
  updatePasswordStrength();
  validateForm(false);
}

document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;

  initialiseTheme();

  if (page === 'tasks') {
    initialiseTasks();
  }

  if (page === 'products') {
    initialiseProducts();
  }

  if (page === 'registration') {
    initialiseRegistration();
  }
});
