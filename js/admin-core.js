/**
 * MAISON — Admin Core Interactions
 * Handles sidebar toggles, tabs, modals, and other micro-interactions for the admin dashboard.
 */

document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  initTabs();
  initDropdowns();
  initSkeletons();
  if (typeof AdminSlideOver !== 'undefined') AdminSlideOver.init();
  if (typeof initBulkActions === 'function') initBulkActions();
});

/**
 * Mobile Sidebar Toggle & Backdrop Overlay
 */
function initSidebar() {
  const sidebar = document.querySelector('.admin-sidebar');
  const toggleBtn = document.querySelector('#admin-sidebar-toggle');
  if (!sidebar) return;

  // Auto-inject backdrop if missing
  let backdrop = document.querySelector('.admin-sidebar-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'admin-sidebar-backdrop';
    document.body.appendChild(backdrop);
  }

  const toggleSidebar = (show) => {
    const shouldOpen = show !== undefined ? show : !sidebar.classList.contains('open');
    sidebar.classList.toggle('open', shouldOpen);
    backdrop.classList.toggle('open', shouldOpen);
    document.body.style.overflow = shouldOpen && window.innerWidth < 768 ? 'hidden' : '';
  };

  if (toggleBtn) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSidebar();
    });
  }

  backdrop.addEventListener('click', () => toggleSidebar(false));

  // Close sidebar on mobile item click
  sidebar.querySelectorAll('.admin-nav-item').forEach(item => {
    item.addEventListener('click', () => {
      if (window.innerWidth < 768) toggleSidebar(false);
    });
  });
}

/**
 * Tab Navigation Logic
 */
function initTabs() {
  const tabContainers = document.querySelectorAll('.admin-tabs-container');
  
  tabContainers.forEach(container => {
    const tabs = container.querySelectorAll('.admin-tab');
    const contents = container.querySelectorAll('.admin-tab-content');
    
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        // Remove active from all
        tabs.forEach(t => t.classList.remove('active'));
        contents.forEach(c => c.classList.remove('active'));
        
        // Add active to current
        tab.classList.add('active');
        const targetId = tab.getAttribute('data-target');
        const targetContent = container.querySelector(targetId);
        if (targetContent) {
          targetContent.classList.add('active');
        }
      });
    });
  });
}

/**
 * Simple Dropdowns (e.g., Profile, Actions)
 */
function initDropdowns() {
  const triggers = document.querySelectorAll('.admin-dropdown-trigger');
  
  triggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const target = document.querySelector(trigger.getAttribute('data-target'));
      if (target) {
        target.classList.toggle('active');
      }
    });
  });
  
  // Close dropdowns on outside click
  document.addEventListener('click', () => {
    document.querySelectorAll('.admin-dropdown-menu').forEach(menu => {
      menu.classList.remove('active');
    });
  });
}

/**
 * Mock loading state removal (Skeleton to real data)
 */
function initSkeletons() {
  const skeletons = document.querySelectorAll('.skeleton-loading');
  if(skeletons.length > 0) {
    setTimeout(() => {
      skeletons.forEach(s => s.classList.remove('skeleton-loading'));
    }, 800); // Mock network delay
  }
}

/**
 * Show a toast notification
 * @param {string} message 
 * @param {'success'|'error'|'info'} type 
 */
window.showAdminToast = function(message, type = 'info') {
  const toastContainer = document.getElementById('admin-toast-container') || createToastContainer();
  
  const toast = document.createElement('div');
  toast.className = `admin-toast admin-toast-${type}`;
  toast.textContent = message;
  
  toastContainer.appendChild(toast);
  
  // Animate in
  setTimeout(() => toast.classList.add('show'), 10);
  
  // Remove after 3 seconds
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function createToastContainer() {
  const container = document.createElement('div');
  container.id = 'admin-toast-container';
  container.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:9999;display:flex;flex-direction:column;gap:8px;';
  document.body.appendChild(container);
  return container;
}

/**
 * Slide-Over Mechanics
 */
const AdminSlideOver = {
  init() {
    this.backdrop = document.getElementById('admin-slide-over-backdrop');
    this.panel = document.getElementById('admin-slide-over');
    if (!this.backdrop || !this.panel) return;

    // Triggers
    document.querySelectorAll('[data-slide-over]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const contentId = btn.getAttribute('data-slide-over');
        this.open(contentId);
      });
    });

    // Close logic
    const closeBtns = document.querySelectorAll('.admin-slide-over-close');
    closeBtns.forEach(btn => btn.addEventListener('click', () => this.close()));
    this.backdrop.addEventListener('click', () => this.close());
  },
  open(contentId) {
    // In a real app, you would load content specific to contentId here.
    this.backdrop.classList.add('is-open');
    this.panel.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  },
  close() {
    this.backdrop.classList.remove('is-open');
    this.panel.classList.remove('is-open');
    document.body.style.overflow = '';
  }
};

/**
 * Bulk Actions Selection Logic
 */
function initBulkActions() {
  const masterCheckbox = document.getElementById('selectAll');
  const rowCheckboxes = document.querySelectorAll('.row-checkbox');
  const bulkBar = document.getElementById('admin-bulk-actions');
  const countSpan = document.getElementById('bulk-selected-count');

  if (!masterCheckbox || !bulkBar) return;

  function updateBulkBar() {
    const checked = document.querySelectorAll('.row-checkbox:checked').length;
    if (checked > 0) {
      countSpan.textContent = `${checked} selected`;
      bulkBar.classList.add('is-visible');
    } else {
      bulkBar.classList.remove('is-visible');
    }
  }

  masterCheckbox.addEventListener('change', (e) => {
    rowCheckboxes.forEach(cb => {
      cb.checked = e.target.checked;
      const tr = cb.closest('tr');
      if(e.target.checked) tr.style.background = 'var(--color-canvas-muted)';
      else tr.style.background = '';
    });
    updateBulkBar();
  });

  rowCheckboxes.forEach(cb => {
    cb.addEventListener('change', (e) => {
      const tr = cb.closest('tr');
      if(e.target.checked) tr.style.background = 'var(--color-canvas-muted)';
      else tr.style.background = '';
      
      const allChecked = Array.from(rowCheckboxes).every(c => c.checked);
      const someChecked = Array.from(rowCheckboxes).some(c => c.checked);
      masterCheckbox.checked = allChecked;
      masterCheckbox.indeterminate = someChecked && !allChecked;
      updateBulkBar();
    });
  });
}

// Add to DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  AdminSlideOver.init();
  initBulkActions();
});
