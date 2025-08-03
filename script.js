// Theme switching with persistence
const body = document.body;
const themeToggle = document.getElementById('themeToggle');
const navItems = document.querySelectorAll('.nav-item');
const pageTitle = document.getElementById('pageTitle');
const pageSub = document.getElementById('pageSub');
const contentSections = document.querySelectorAll('[data-section-content]');
const toastEl = document.getElementById('toast');
const notifBtn = document.getElementById('notifBtn');
const notifDropdown = document.getElementById('notifDropdown');
const profileBtn = document.getElementById('profileBtn');
const profileDropdown = document.getElementById('profileDropdown');
const searchInput = document.getElementById('searchInput');
const suggestionsBox = document.getElementById('suggestions');
const notifBadge = document.getElementById('notifBadge');

// -- Theme logic
function applyTheme(theme) {
  body.setAttribute('data-theme', theme);
  const icon = theme === 'dark' ? '☀️' : '🌙';
  const label = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
  themeToggle.querySelector('.icon').textContent = icon;
  themeToggle.querySelector('.label').textContent = label;
  localStorage.setItem('admin-dashboard-theme', theme);
}

function initTheme() {
  const stored = localStorage.getItem('admin-dashboard-theme');
  if (stored === 'dark' || stored === 'light') {
    applyTheme(stored);
  } else {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDark ? 'dark' : 'light');
  }
}
themeToggle.addEventListener('click', () => {
  const current = body.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  applyTheme(current === 'dark' ? 'light' : 'dark');
});
initTheme();

// -- Navigation
function showSection(section) {
  // update active nav
  navItems.forEach(n => n.classList.toggle('active', n.dataset.section === section));
  // header text
  switch (section) {
    case 'overview':
      pageTitle.textContent = 'Overview';
      pageSub.textContent = "Welcome back, here's what's happening with your system.";
      break;
    case 'users':
      pageTitle.textContent = 'Users';
      pageSub.textContent = 'User metrics and management.';
      break;
    case 'analytics':
      pageTitle.textContent = 'Analytics';
      pageSub.textContent = 'Deep dive into performance and growth.';
      break;
    case 'products':
      pageTitle.textContent = 'Products';
      pageSub.textContent = 'Inventory and catalog management.';
      break;
    case 'activity':
      pageTitle.textContent = 'Recent Activity';
      pageSub.textContent = 'Latest system and user events.';
      break;
    case 'settings':
      pageTitle.textContent = 'Settings';
      pageSub.textContent = 'Application preferences and security.';
      break;
    default:
      pageTitle.textContent = 'Overview';
      pageSub.textContent = '';
  }
  // show/hide panels
  contentSections.forEach(panel => {
    if (panel.dataset.sectionContent === section || (section === 'overview' && panel.dataset.sectionContent === 'overview' && section === 'overview')) {
      panel.style.display = '';
    } else {
      panel.style.display = 'none';
    }
  });
  if (section === 'products') {
    renderProducts();
  }
  toast(`Switched to ${section.charAt(0).toUpperCase() + section.slice(1)}`);
}

navItems.forEach(item => {
  item.addEventListener('click', () => showSection(item.dataset.section));
});

// -- Toast utility
let toastTimeout;
function toast(msg, duration = 1500) {
  clearTimeout(toastTimeout);
  toastEl.textContent = msg;
  toastEl.style.display = 'block';
  toastEl.style.opacity = '1';
  toastTimeout = setTimeout(() => {
    toastEl.style.transition = 'opacity .4s';
    toastEl.style.opacity = '0';
    setTimeout(() => { toastEl.style.display = 'none'; toastEl.style.transition = ''; }, 400);
  }, duration);
}

// -- Dropdown toggles
function closeAllDropdowns() {
  notifDropdown.style.display = 'none';
  profileDropdown.style.display = 'none';
}
notifBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const open = notifDropdown.style.display === 'block';
  closeAllDropdowns();
  notifDropdown.style.display = open ? 'none' : 'block';
});
profileBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const open = profileDropdown.style.display === 'block';
  closeAllDropdowns();
  profileDropdown.style.display = open ? 'none' : 'block';
});
document.addEventListener('click', () => closeAllDropdowns());
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeAllDropdowns();
});

// -- Search suggestions (static)
const suggestions = ['User metrics', 'Revenue report', 'Top products', 'Recent signups', 'System status'];
searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  suggestionsBox.innerHTML = '';
  if (q === '') {
    suggestionsBox.style.display = 'none';
    return;
  }
  const filtered = suggestions.filter(s => s.toLowerCase().includes(q));
  if (filtered.length === 0) {
    suggestionsBox.style.display = 'none';
    return;
  }
  filtered.forEach(s => {
    const div = document.createElement('div');
    div.className = 'item';
    div.textContent = s;
    div.addEventListener('click', () => {
      searchInput.value = s;
      suggestionsBox.style.display = 'none';
      toast(`Searched: ${s}`);
    });
    suggestionsBox.appendChild(div);
  });
  suggestionsBox.style.display = 'block';
});
document.addEventListener('click', (e) => {
  if (!searchInput.contains(e.target)) suggestionsBox.style.display = 'none';
});

// -- Simple sales chart (canvas)
function drawSalesChart() {
  const canvas = document.getElementById('salesChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0,0,w,h);
  const data = [120, 180, 150, 220, 300, 260, 340, 310, 380, 420, 390, 450, 500, 480, 530, 600, 580, 620, 650, 700, 680, 720, 760, 800, 780, 820, 850, 900, 880, 920];
  const max = Math.max(...data);
  const min = Math.min(...data);
  const padding = 30;
  const usableH = h - padding * 2;
  const usableW = w - padding * 2;

  // axes
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(100,100,100,0.2)';
  ctx.beginPath();
  ctx.moveTo(padding, padding);
  ctx.lineTo(padding, h - padding);
  ctx.moveTo(padding, h - padding);
  ctx.lineTo(w - padding, h - padding);
  ctx.stroke();

  // line
  ctx.lineWidth = 2;
  const primaryColor = getComputedStyle(document.body).getPropertyValue('--primary').trim();
  ctx.strokeStyle = primaryColor;
  ctx.beginPath();
  data.forEach((val, i) => {
    const x = padding + (i / (data.length -1)) * usableW;
    const y = padding + ((max - val) / (max - min)) * usableH;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // dots
  ctx.fillStyle = primaryColor;
  data.forEach((val, i) => {
    const x = padding + (i / (data.length -1)) * usableW;
    const y = padding + ((max - val) / (max - min)) * usableH;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // labels
  ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--muted').trim();
  ctx.font = '10px system-ui';
  ctx.fillText(`Max: ${max}`, w - padding - 60, padding + 12);
  ctx.fillText(`Min: ${min}`, w - padding - 60, h - padding - 4);
}

// -- Products logic
const products = [
  { id: 1, name: "Leather Jacket", price: 129.99, stock: 45, image: null },
  { id: 2, name: "Running Shoes", price: 89.50, stock: 120, image: null },
  { id: 3, name: "Wrist Watch", price: 199.00, stock: 8, image: null },
  { id: 4, name: "Denim Jeans", price: 59.99, stock: 0, image: null },
  { id: 5, name: "Sunglasses", price: 49.99, stock: 200, image: null }
];

function formatPrice(p) {
  return '$' + p.toFixed(2);
}
function stockBadge(stock) {
  if (stock === 0) return `<span class="badge-stock out-stock">Out of stock</span>`;
  if (stock < 10) return `<span class="badge-stock low-stock">Low stock</span>`;
  return `<span class="badge-stock in-stock">In stock</span>`;
}
function renderProducts() {
  const container = document.getElementById('productsGrid');
  if (!container) return;
  container.innerHTML = '';
  products.forEach(prod => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-image" aria-label="${prod.name} image">
        ${prod.image ? `<img src="${prod.image}" alt="${prod.name}" style="max-width:100%; max-height:100%; object-fit:cover;">` : 'No image'}
      </div>
      <div class="product-info">
        <p class="product-title">${prod.name}</p>
        <div class="product-price-stock">
          <div class="price">${formatPrice(prod.price)}</div>
          <div class="stock">${stockBadge(prod.stock)}</div>
        </div>
      </div>
      <div class="product-actions">
        <button class="btn-sm btn-edit" data-action="edit" data-id="${prod.id}">Edit</button>
        <button class="btn-sm btn-delete" data-action="delete" data-id="${prod.id}">Delete</button>
      </div>
    `;
    container.appendChild(card);
  });

  container.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      const id = parseInt(btn.dataset.id, 10);
      const prod = products.find(p => p.id === id);
      if (!prod) return;
      if (action === 'edit') {
        toast(`Edit clicked for "${prod.name}"`);
      } else if (action === 'delete') {
        toast(`Delete clicked for "${prod.name}"`);
      }
    });
  });
}

// Initial render
window.addEventListener('load', () => {
  drawSalesChart();
  showSection('overview'); // initial
});
window.addEventListener('resize', () => {
  drawSalesChart();
});
