/**
 * MAISON — Global JavaScript
 * Handles: Navigation, Cart, Wishlist, Search, Toast, Scroll Reveal, Quick View
 */

/* ============================================================
   UTILITIES
   ============================================================ */
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const on = (el, event, fn) => el && el.addEventListener(event, fn);
const off = (el, event, fn) => el && el.removeEventListener(event, fn);

/* ============================================================
   STATE — Cart & Wishlist (localStorage)
   ============================================================ */
const State = {
  get cart() {
    try { return JSON.parse(localStorage.getItem('maison_cart') || '[]'); }
    catch { return []; }
  },
  setCart(items) {
    localStorage.setItem('maison_cart', JSON.stringify(items));
    State.syncCart();
  },
  get wishlist() {
    try { return JSON.parse(localStorage.getItem('maison_wishlist') || '[]'); }
    catch { return []; }
  },
  setWishlist(ids) {
    localStorage.setItem('maison_wishlist', JSON.stringify(ids));
    State.syncWishlist();
  },
  syncCart() {
    const count = State.cart.reduce((sum, i) => sum + i.qty, 0);
    $$('[data-cart-count]').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  },
  syncWishlist() {
    const ids = State.wishlist;
    $$('[data-wishlist-id]').forEach(btn => {
      const id = btn.dataset.wishlistId;
      btn.classList.toggle('is-active', ids.includes(id));
    });
  },
};

/* ============================================================
   CART
   ============================================================ */
const Cart = {
  add(item) {
    const cart = State.cart;
    const idx = cart.findIndex(i => i.id === item.id && i.size === item.size && i.color === item.color);
    if (idx > -1) {
      cart[idx].qty += item.qty || 1;
    } else {
      cart.push({ ...item, qty: item.qty || 1 });
    }
    State.setCart(cart);
    Toast.show('Added to Cart', `${item.name} — ${item.size || ''}`, 'success');
    return cart;
  },
  remove(id, size, color) {
    const cart = State.cart.filter(i => !(i.id === id && i.size === size && i.color === color));
    State.setCart(cart);
  },
  updateQty(id, size, color, qty) {
    const cart = State.cart;
    const idx = cart.findIndex(i => i.id === id && i.size === size && i.color === color);
    if (idx > -1) {
      if (qty < 1) { Cart.remove(id, size, color); return; }
      cart[idx].qty = qty;
      State.setCart(cart);
    }
  },
  total() {
    return State.cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
  },
  count() {
    return State.cart.reduce((sum, i) => sum + i.qty, 0);
  }
};

/* ============================================================
   WISHLIST
   ============================================================ */
const Wishlist = {
  toggle(id, name) {
    let ids = State.wishlist;
    if (ids.includes(id)) {
      ids = ids.filter(i => i !== id);
      Toast.show('Removed', `${name} removed from wishlist`);
    } else {
      ids.push(id);
      Toast.show('Saved', `${name} added to wishlist`, 'success');
    }
    State.setWishlist(ids);
  },
  has(id) { return State.wishlist.includes(id); }
};

/* ============================================================
   TOAST NOTIFICATIONS
   ============================================================ */
const Toast = {
  container: null,
  init() {
    this.container = document.getElementById('toast-container');
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
  },
  show(title, message = '', type = '', duration = 3500) {
    if (!this.container) this.init();

    const icons = {
      success: `<svg width="20" height="20" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M20 6L9 17l-5-5"/></svg>`,
      error:   `<svg width="20" height="20" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
      warning: `<svg width="20" height="20" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 9v3m0 3h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>`,
      info:    `<svg width="20" height="20" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 16v-4m0-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
      default: `<svg width="20" height="20" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
    };

    const toast = document.createElement('div');
    toast.className = `toast${type ? ` toast-${type}` : ''}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.default}</span>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        ${message ? `<div class="toast-message">${message}</div>` : ''}
      </div>
      <button class="toast-close" aria-label="Close">
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2.5" stroke-linecap="round" d="M18 6L6 18M6 6l12 12"/></svg>
      </button>
    `;

    const closeBtn = toast.querySelector('.toast-close');
    const remove = () => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(24px)';
      toast.style.transition = 'all 200ms ease';
      setTimeout(() => toast.remove(), 200);
    };

    on(closeBtn, 'click', remove);
    this.container.appendChild(toast);
    setTimeout(remove, duration);
  }
};

/* ============================================================
   NAVIGATION
   ============================================================ */
const Nav = {
  nav: null,
  header: null,
  lastScrollY: 0,
  ticking: false,

  init() {
    this.nav = $('#main-nav');
    this.header = $('.site-header') || (this.nav ? this.nav.closest('header') : null);
    if (!this.nav && !this.header) return;

    if (this.nav) {
      this.isLightNav = this.nav.classList.contains('nav-light-theme');
    }

    // Insert scroll progress track on sticky header if not present
    if (this.header && !document.getElementById('pill-scroll-progress')) {
      const progressBar = document.createElement('div');
      progressBar.id = 'pill-scroll-progress';
      progressBar.className = 'pill-scroll-progress';
      this.header.appendChild(progressBar);
    }

    // Scroll behavior with RAF for 60fps/120fps hardware smooth performance
    window.addEventListener('scroll', () => {
      if (!this.ticking) {
        window.requestAnimationFrame(() => {
          this.onScroll();
          this.ticking = false;
        });
        this.ticking = true;
      }
    }, { passive: true });

    // Mobile drawer
    const mobileBtn = $('#nav-mobile-btn');
    const overlay = $('#mobile-nav-overlay');
    const drawer = $('#mobile-nav-drawer');
    const closeBtn = $('#mobile-nav-close');

    const openDrawer = () => {
      overlay?.classList.add('is-open');
      drawer?.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    };

    const closeDrawer = () => {
      overlay?.classList.remove('is-open');
      drawer?.classList.remove('is-open');
      document.body.style.overflow = '';
    };

    on(mobileBtn, 'click', openDrawer);
    on(overlay, 'click', closeDrawer);
    on(closeBtn, 'click', closeDrawer);

    // Announcement bar close
    const annClose = $('#announcement-close');
    const annBar = $('#announcement-bar');
    on(annClose, 'click', () => {
      annBar?.remove();
      document.documentElement.style.setProperty('--announcement-height', '0px');
    });

    // Run once on init
    this.onScroll();
  },

  onScroll() {
    const y = Math.max(0, window.scrollY || window.pageYOffset);
    const header = this.header || (this.nav ? (this.nav.closest('header') || this.nav) : null);
    const stickyNav = $('#sticky-nav-compact');

    if (this.nav) {
      this.nav.classList.toggle('is-scrolled', y > 20);
    }

    // Floating Pill: Sticky floating state at >40px, Compact Shrink morph at >90px
    if (header) {
      header.classList.toggle('is-sticky', y > 40);
      header.classList.toggle('is-compact', y > 90);
    }

    if (stickyNav) {
      stickyNav.classList.toggle('is-compact', y > 160);
    }

    // Floating Pill Scroll Progress Bar
    const scrollMax = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollMax > 0) {
      const progressPercent = Math.min(100, Math.max(0, (y / scrollMax) * 100));
      const pillProgress = $('#pill-scroll-progress');
      if (pillProgress) pillProgress.style.width = progressPercent + '%';
    }

    // Toggle light theme back to dark on scroll if it started light
    if (this.isLightNav && this.nav) {
      if (y > 50) this.nav.classList.remove('nav-light-theme');
      else this.nav.classList.add('nav-light-theme');
    }

    this.lastScrollY = y;
  }
};

/* ============================================================
   SEARCH OVERLAY
   ============================================================ */
const Search = {
  overlay: null,
  input: null,
  trendingEl: null,
  debounceTimer: null,

  // Demo product data for live search
  products: [
    { name: 'Relaxed Linen Shirt', brand: 'MAISON', price: '₹3,499', href: 'product.html?id=p1', tag: 'New' },
    { name: 'Wide-Leg Linen Trousers', brand: 'MAISON', price: '₹4,299', href: 'product.html?id=p2', tag: '' },
    { name: 'Open-Collar Silk Shirt', brand: 'MAISON', price: '₹5,999', href: 'product.html?id=p3', tag: 'Bestseller' },
    { name: 'Minimal Cotton Tee', brand: 'MAISON', price: '₹1,799', href: 'product.html?id=p4', tag: '' },
    { name: 'Draped Midi Dress', brand: 'MAISON', price: '₹6,499', href: 'product.html?id=p5', tag: 'New' },
    { name: 'Tailored Linen Blazer', brand: 'MAISON', price: '₹8,999', href: 'product.html?id=p6', tag: '' },
    { name: 'Slip Midi Skirt', brand: 'MAISON', price: '₹3,299', href: 'product.html?id=p7', tag: 'Sale' },
    { name: 'Oversized Cotton Jacket', brand: 'MAISON', price: '₹7,499', href: 'product.html?id=p8', tag: '' },
  ],

  init() {
    this.overlay = $('#search-overlay');
    this.input = $('#search-input-main');
    this.trendingEl = this.overlay?.querySelector('.search-chips')?.closest('div');

    $$('[data-open-search]').forEach(btn => {
      on(btn, 'click', () => this.open());
    });

    on($('#search-overlay-close'), 'click', () => this.close());

    // Close on backdrop click (not on the panel)
    on(this.overlay, 'click', (e) => {
      if (!e.target.closest('.search-panel')) this.close();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.close();
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        this.open();
      }
    });

    // Live search with debounce
    on(this.input, 'input', (e) => {
      clearTimeout(this.debounceTimer);
      const q = e.target.value.trim();
      // Toggle trending chips visibility
      if (this.trendingEl) {
        this.trendingEl.style.display = q.length > 0 ? 'none' : '';
      }
      if (q.length < 1) {
        this.clearResults();
        return;
      }
      this.debounceTimer = setTimeout(() => this.onSearch(q), 180);
    });

    // Chip clicks — fill input and search
    $$('[data-search-chip]', this.overlay).forEach(chip => {
      on(chip, 'click', () => {
        const text = chip.textContent.trim();
        if (this.input) {
          this.input.value = text;
          this.input.focus();
          this.input.dispatchEvent(new Event('input'));
        }
      });
    });
  },

  open() {
    this.overlay?.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => this.input?.focus(), 120);
  },

  close() {
    this.overlay?.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (this.input) this.input.value = '';
      this.clearResults();
      if (this.trendingEl) this.trendingEl.style.display = '';
    }, 280); // wait for close animation
  },

  clearResults() {
    const el = $('#search-results');
    if (el) el.innerHTML = '';
  },

  onSearch(query) {
    const resultsEl = $('#search-results');
    if (!resultsEl) return;

    // Show skeletons first
    resultsEl.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:2px;">
        ${Array.from({length: 3}).map(() => `
          <div class="search-result-item" style="display:flex;align-items:center;justify-content:space-between;padding:var(--space-3) var(--space-2);border-radius:var(--radius-md);">
            <div style="display:flex;align-items:center;gap:var(--space-3);width:100%">
              <div class="skeleton" style="width:14px;height:14px;border-radius:50%;flex-shrink:0"></div>
              <div style="flex:1">
                <div class="skeleton skeleton-text short" style="margin-bottom:4px"></div>
                <div class="skeleton skeleton-text" style="width:30%;height:10px"></div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    setTimeout(() => {
      const q = query.toLowerCase();
      const matches = this.products.filter(p =>
        p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
      );

      if (matches.length === 0) {
        resultsEl.innerHTML = `
          <div style="padding:var(--space-5) 0;text-align:center;color:var(--color-ink-tertiary);font-size:var(--text-sm);">
            No results for <strong style="color:var(--color-ink)">"${query}"</strong>
          </div>`;
        return;
      }

      resultsEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:2px;">
          ${matches.map((p, i) => `
            <a href="${p.href}" class="search-result-item" style="
              display:flex;align-items:center;justify-content:space-between;
              padding:var(--space-3) var(--space-2);border-radius:var(--radius-md);
              text-decoration:none;color:var(--color-ink);
              transition:background 0.15s;
              animation:fadeUp 0.2s both;
              animation-delay:${i * 30}ms;
            "
            onmouseenter="this.style.background='var(--color-canvas-subtle)'"
            onmouseleave="this.style.background=''"
            >
              <div style="display:flex;align-items:center;gap:var(--space-3);">
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" style="color:var(--color-ink-tertiary);flex-shrink:0">
                  <path stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z"/>
                </svg>
                <div>
                  <div style="font-size:var(--text-sm);font-weight:var(--weight-medium)">${p.name}</div>
                  <div style="font-size:var(--text-xs);color:var(--color-ink-tertiary)">${p.brand}</div>
                </div>
                ${p.tag ? `<span style="font-size:10px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;padding:2px 7px;border-radius:999px;background:var(--color-accent-subtle);color:var(--color-accent-dark)">${p.tag}</span>` : ''}
              </div>
              <span style="font-family:var(--font-mono);font-size:var(--text-xs);color:var(--color-ink-secondary)">${p.price}</span>
            </a>
          `).join('')}
        </div>
        <div style="padding-top:var(--space-3);text-align:center;">
          <a href="shop.html?q=${encodeURIComponent(query)}" style="
            font-size:var(--text-xs);color:var(--color-accent-dark);
            font-weight:var(--weight-medium);text-decoration:underline;text-underline-offset:3px;
          ">View all results for "${query}"</a>
        </div>
      `;
    }, 400); // skeleton display time
  }
};


/* ============================================================
   CART DRAWER
   ============================================================ */
const CartDrawer = {
  overlay: null,
  drawer: null,
  init() {
    this.overlay = $('#cart-drawer-overlay');
    this.drawer = $('#cart-drawer');

    $$('[data-open-cart]').forEach(btn => {
      on(btn, 'click', () => this.open());
    });

    on($('#cart-drawer-close'), 'click', () => this.close());
    on(this.overlay, 'click', () => this.close());
  },
  open() {
    this.overlay?.classList.add('is-open');
    this.drawer?.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    this.render();
  },
  close() {
    this.overlay?.classList.remove('is-open');
    this.drawer?.classList.remove('is-open');
    document.body.style.overflow = '';
  },
  render() {
    const items = State.cart;
    const body = $('#cart-drawer-body');
    if (!body) return;

    if (items.length === 0) {
      body.innerHTML = `
        <div class="empty-state" style="padding:var(--space-16) var(--space-6)">
          <svg class="empty-icon" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
          <div class="empty-title" style="font-size:var(--text-xl)">Your cart is empty</div>
          <div class="empty-description">Discover our latest collections and add items you love.</div>
          <a href="shop.html" class="btn btn-primary btn-sm">Shop Now</a>
        </div>
      `;
      const footer = $('#cart-drawer-footer');
      if (footer) footer.style.display = 'none';
      return;
    }

    const footer = $('#cart-drawer-footer');
    if (footer) footer.style.display = '';

    body.innerHTML = items.map(item => `
      <div class="cart-item" data-item-id="${item.id}" data-item-size="${item.size}" data-item-color="${item.color}">
        <div class="cart-item-image">
          <img src="${item.image || 'https://placehold.co/80x100/f3f1ec/7a7669?text=IMG'}" alt="${item.name}" loading="lazy">
        </div>
        <div class="cart-item-details">
          <div class="cart-item-brand label-sm text-tertiary">${item.brand || 'MAISON'}</div>
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-meta text-xs text-tertiary">${[item.color, item.size].filter(Boolean).join(' · ')}</div>
          <div class="cart-item-footer">
            <div class="qty-stepper">
              <button class="qty-btn" data-action="decrease" aria-label="Decrease">
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M5 12h14"/></svg>
              </button>
              <span class="qty-value">${item.qty}</span>
              <button class="qty-btn" data-action="increase" aria-label="Increase">
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 5v14m-7-7h14"/></svg>
              </button>
            </div>
            <span class="cart-item-price">₹${(item.price * item.qty).toLocaleString('en-IN')}</span>
          </div>
        </div>
        <button class="cart-item-remove" data-action="remove" aria-label="Remove item">
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>
    `).join('');

    // Update total
    const totalEl = $('#cart-drawer-total');
    if (totalEl) totalEl.textContent = `₹${Cart.total().toLocaleString('en-IN')}`;

    // Event listeners
    body.querySelectorAll('[data-action]').forEach(btn => {
      on(btn, 'click', (e) => {
        const item = btn.closest('.cart-item');
        const id = item?.dataset.itemId;
        const size = item?.dataset.itemSize;
        const color = item?.dataset.itemColor;
        const action = btn.dataset.action;
        const currentQty = parseInt(item?.querySelector('.qty-value')?.textContent || 1);

        if (action === 'remove') {
          Cart.remove(id, size, color);
          this.render();
        } else if (action === 'decrease') {
          Cart.updateQty(id, size, color, currentQty - 1);
          this.render();
        } else if (action === 'increase') {
          Cart.updateQty(id, size, color, currentQty + 1);
          this.render();
        }
      });
    });
  }
};

/* ============================================================
   SCROLL REVEAL (IntersectionObserver)
   ============================================================ */
const ScrollReveal = {
  observer: null,
  init() {
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          this.observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -48px 0px' });

    $$('.reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger-children').forEach(el => {
      this.observer.observe(el);
    });
  }
};

/* ============================================================
   QUICK VIEW MODAL
   ============================================================ */
const QuickView = {
  modal: null,
  init() {
    this.modal = $('#quick-view-modal');

    $$('[data-quick-view]').forEach(btn => {
      on(btn, 'click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const productId = btn.dataset.quickView;
        this.open(productId);
      });
    });

    on($('#quick-view-close'), 'click', () => this.close());
    on($('#quick-view-overlay'), 'click', (e) => {
      if (e.target === e.currentTarget) this.close();
    });
  },
  open(productId) {
    const overlay = $('#quick-view-overlay');
    overlay?.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    // In production, fetch product data by ID
  },
  close() {
    const overlay = $('#quick-view-overlay');
    overlay?.classList.remove('is-open');
    document.body.style.overflow = '';
  }
};

/* ============================================================
   WISHLIST BUTTONS
   ============================================================ */
const WishlistBtns = {
  init() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-wishlist-id]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const id = btn.dataset.wishlistId;
      const name = btn.dataset.wishlistName || 'Item';
      btn.classList.add('is-active');
      Wishlist.toggle(id, name);
    });
    State.syncWishlist();
  }
};

/* ============================================================
   ADD TO CART BUTTONS (Global quick-add)
   ============================================================ */
const AddToCart = {
  init() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-add-to-cart]');
      if (!btn) return;
      e.preventDefault();

      const data = btn.dataset;
      Cart.add({
        id: data.addToCart,
        name: data.productName || 'Product',
        price: parseFloat(data.productPrice) || 0,
        image: data.productImage || '',
        brand: data.productBrand || 'MAISON',
        size: data.productSize || '',
        color: data.productColor || '',
      });
      
      // Open cart drawer immediately for feedback
      CartDrawer.open();

      btn.classList.add('is-success');
      setTimeout(() => btn.classList.remove('is-success'), 600);
    });
  }
};

/* ============================================================
   ACCORDION
   ============================================================ */
const Accordion = {
  init() {
    $$('.accordion-trigger').forEach(trigger => {
      on(trigger, 'click', () => {
        const item = trigger.closest('.accordion-item');
        const isOpen = item.classList.contains('is-open');

        // Close siblings if needed
        const siblings = $$('.accordion-item', item.parentElement);
        siblings.forEach(s => s.classList.remove('is-open'));

        if (!isOpen) item.classList.add('is-open');
      });
    });
  }
};

/* ============================================================
   TABS
   ============================================================ */
const Tabs = {
  init() {
    $$('.tab-btn').forEach(btn => {
      on(btn, 'click', () => {
        const tabGroup = btn.closest('[data-tabs]');
        if (!tabGroup) return;
        const target = btn.dataset.tab;

        // Update buttons
        $$('.tab-btn', tabGroup).forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Update panels
        $$('.tab-panel', tabGroup).forEach(p => p.classList.remove('active'));
        $(`#${target}`, tabGroup)?.classList.add('active');
      });
    });
  }
};

/* ============================================================
   STICKY NAV HIDE/SHOW ON SCROLL
   ============================================================ */
const StickyNav = {
  lastY: 0,
  nav: null,
  init() {
    this.nav = $('#main-nav');
    window.addEventListener('scroll', () => this.tick(), { passive: true });
  },
  tick() {
    const y = window.scrollY;
    if (this.nav) {
      // Show on scroll up, hide on scroll down (only after 100px)
      if (y > 100) {
        if (y < this.lastY) {
          this.nav.style.transform = 'translateY(0)';
        } else {
          this.nav.style.transform = 'translateY(-100%)';
        }
      } else {
        this.nav.style.transform = '';
      }
    }
    this.lastY = y;
  }
};

/* ============================================================
   IMAGE LAZY LOAD
   ============================================================ */
const LazyImages = {
  init() {
    if ('loading' in HTMLImageElement.prototype) return; // native support

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
          }
          observer.unobserve(img);
        }
      });
    });

    $$('img[data-src]').forEach(img => observer.observe(img));
  }
};

/* ============================================================
   FILTERS TOGGLE (Mobile)
   ============================================================ */
const FiltersDrawer = {
  init() {
    const openBtn = $('#open-filters');
    const closeBtn = $('#close-filters');
    const overlay = $('#filters-overlay');
    const drawer = $('#filters-drawer');

    const open = () => {
      overlay?.classList.add('is-open');
      drawer?.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    };

    const close = () => {
      overlay?.classList.remove('is-open');
      drawer?.classList.remove('is-open');
      document.body.style.overflow = '';
    };

    on(openBtn, 'click', open);
    on(closeBtn, 'click', close);
    on(overlay, 'click', close);
  }
};

/* ============================================================
   NOTIFICATION BAR (Announcement)
   ============================================================ */
const AnnouncementBar = {
  init() {
    const bar = $('#announcement-bar');
    if (!bar) return;
    // Restore if not dismissed in this session
    const dismissed = sessionStorage.getItem('announcement_dismissed');
    if (dismissed) bar.remove();
  },
  dismiss() {
    const bar = $('#announcement-bar');
    bar?.remove();
    sessionStorage.setItem('announcement_dismissed', '1');
  }
};

/* ============================================================
   PROMO CODE INPUT
   ============================================================ */
const PromoCode = {
  init() {
    const form = $('#promo-form');
    if (!form) return;
    on(form, 'submit', (e) => {
      e.preventDefault();
      const input = $('#promo-input');
      const code = input?.value.trim().toUpperCase();
      if (!code) return;
      // Demo codes
      const codes = { 'MAISON10': 10, 'WELCOME20': 20, 'FIRST15': 15 };
      if (codes[code]) {
        Toast.show('Promo Applied!', `${codes[code]}% discount added`, 'success');
        input.value = '';
        const discountEl = $('#promo-discount');
        if (discountEl) {
          discountEl.textContent = `-${codes[code]}%`;
          discountEl.closest('.promo-line')?.classList.remove('hidden');
        }
      } else {
        Toast.show('Invalid Code', 'This promo code is not valid or has expired.', 'error');
      }
    });
  }
};

/* ============================================================
   FORM VALIDATION
   ============================================================ */
const FormValidation = {
  validate(form) {
    let valid = true;
    $$('[required]', form).forEach(field => {
      const value = field.value.trim();
      const group = field.closest('.form-group');
      const errorEl = group?.querySelector('.form-error');

      if (!value) {
        field.classList.add('is-error');
        if (errorEl) errorEl.style.display = 'flex';
        valid = false;
      } else {
        field.classList.remove('is-error');
        if (errorEl) errorEl.style.display = 'none';
      }

      // Email validation
      if (field.type === 'email' && value) {
        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        if (!emailOk) {
          field.classList.add('is-error');
          if (errorEl) { errorEl.textContent = 'Please enter a valid email'; errorEl.style.display = 'flex'; }
          valid = false;
        }
      }
    });
    return valid;
  },

  init() {
    $$('form[data-validate]').forEach(form => {
      on(form, 'submit', (e) => {
        if (!this.validate(form)) e.preventDefault();
      });

      // Live validation
      $$('[required]', form).forEach(field => {
        on(field, 'blur', () => {
          const group = field.closest('.form-group');
          const errorEl = group?.querySelector('.form-error');
          if (!field.value.trim()) {
            field.classList.add('is-error');
            if (errorEl) errorEl.style.display = 'flex';
          } else {
            field.classList.remove('is-error');
            if (errorEl) errorEl.style.display = 'none';
          }
        });
      });
    });
  }
};

/* ============================================================
   NEWSLETTER
   ============================================================ */
const Newsletter = {
  init() {
    $$('form[data-newsletter]').forEach(form => {
      on(form, 'submit', (e) => {
        e.preventDefault();
        const email = form.querySelector('input[type="email"]')?.value;
        if (!email) return;
        const btn = form.querySelector('button[type="submit"]');
        if (btn) { btn.classList.add('is-loading'); btn.disabled = true; }
        // Simulate API call
        setTimeout(() => {
          if (btn) { btn.classList.remove('is-loading'); btn.disabled = false; }
          Toast.show('Thank you!', "You've been added to our newsletter.", 'success');
          form.reset();
        }, 1200);
      });
    });
  }
};

/* ============================================================
   PRODUCT CARD COLORS (hover swatch change)
   ============================================================ */
const ProductCardColors = {
  init() {
    $$('.product-card').forEach(card => {
      const swatches = $$('.color-swatch', card);
      const img = card.querySelector('.product-card-image');

      swatches.forEach(swatch => {
        on(swatch, 'mouseenter', () => {
          swatches.forEach(s => s.classList.remove('active'));
          swatch.classList.add('active');
          // In production, swap image src based on color
        });
      });
    });
  }
};

/* ============================================================
   BACK TO TOP
   ============================================================ */
const BackToTop = {
  btn: null,
  init() {
    this.btn = $('#back-to-top');
    if (!this.btn) return;

    window.addEventListener('scroll', () => {
      const show = window.scrollY > 400;
      this.btn.style.opacity = show ? '1' : '0';
      this.btn.style.pointerEvents = show ? 'auto' : 'none';
    }, { passive: true });

    on(this.btn, 'click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
};

/* ============================================================
   FORMAT HELPERS
   ============================================================ */
const Format = {
  price: (n) => `₹${Number(n).toLocaleString('en-IN')}`,
  date: (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
  abbr: (n) => n >= 1e6 ? `${(n/1e6).toFixed(1)}M` : n >= 1e3 ? `${(n/1e3).toFixed(1)}K` : n,
};

/* ============================================================
   UI ENHANCEMENTS (Custom Cursor, Scroll Progress, Page Transitions)
   ============================================================ */
const UIEnhancements = {
  cursor: null,
  progressBar: null,
  transitionOverlay: null,
  
  init() {
    this.initCursor();
    this.initScrollProgress();
    this.initPageTransitions();
    this.initMagneticButtons();
    this.initParallax();

    // Make entire product cards clickable
    document.addEventListener('click', (e) => {
      const card = e.target.closest('.product-card');
      if (!card || e.target.closest('button') || e.target.closest('a.product-card-cta')) return;
      
      const link = card.querySelector('a.product-card-info, a[href]');
      if (link) window.location.href = link.href;
    });
  },

  initMagneticButtons() {
    // Only apply on non-touch devices
    if (window.matchMedia('(pointer: coarse)').matches) return;

    $$('.btn').forEach(btn => {
      on(btn, 'mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        // Gentle magnetic pull (scale down the movement)
        btn.style.transform = `translate(${x * 0.15}px, ${y * 0.25}px)`;
      });

      on(btn, 'mouseleave', () => {
        btn.style.transform = '';
      });
    });
  },

  initParallax() {
    const parallaxElements = $$('.parallax-bg');
    if (!parallaxElements.length) return;

    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      parallaxElements.forEach(el => {
        const speed = el.dataset.speed || 0.4;
        // Translate Y based on scroll position
        el.style.transform = `translateY(${scrollY * speed}px)`;
      });
    }, { passive: true });
  },

  initCursor() {
    // Only add custom cursor on non-touch devices
    if (window.matchMedia('(pointer: coarse)').matches) return;

    this.cursor = document.createElement('div');
    this.cursor.className = 'custom-cursor';
    document.body.appendChild(this.cursor);

    document.addEventListener('mousemove', (e) => {
      this.cursor.style.left = e.clientX + 'px';
      this.cursor.style.top = e.clientY + 'px';
    });

    const interactiveSelectors = 'a, button, input, select, textarea, [role="button"], .product-card, .search-chip, label';
    
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactiveSelectors)) {
        this.cursor.classList.add('is-hovering');
      }
    });

    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactiveSelectors)) {
        this.cursor.classList.remove('is-hovering');
      }
    });
  },

  initScrollProgress() {
    this.progressBar = document.createElement('div');
    this.progressBar.className = 'scroll-progress-bar';
    document.body.appendChild(this.progressBar);

    window.addEventListener('scroll', () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight > 0) {
        const progress = (window.scrollY / scrollHeight) * 100;
        this.progressBar.style.width = progress + '%';
      }
    }, { passive: true });
  },

  initPageTransitions() {
    this.transitionOverlay = document.createElement('div');
    this.transitionOverlay.className = 'page-transition-overlay';
    document.body.appendChild(this.transitionOverlay);

    // Fade out overlay on load
    requestAnimationFrame(() => {
      this.transitionOverlay.classList.remove('is-active');
    });

    // Intercept internal links for fade out
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (!link) return;
      
      const target = link.getAttribute('target');
      const href = link.getAttribute('href');
      
      if (href && !href.startsWith('#') && !href.startsWith('mailto:') && !href.startsWith('tel:') && target !== '_blank') {
        const isInternal = link.host === window.location.host;
        
        // We also allow relative links like "shop.html" since it's a local file system app
        if (isInternal || !href.startsWith('http')) {
          e.preventDefault();
          this.transitionOverlay.classList.add('is-active');
          setTimeout(() => {
            window.location.href = href;
          }, 350); // wait for fade out
        }
      }
    });
  }
};

/* ============================================================
   INIT — Run all modules on DOMContentLoaded
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Core
  Nav.init();
  Search.init();
  CartDrawer.init();
  WishlistBtns.init();
  AddToCart.init();
  ScrollReveal.init();
  LazyImages.init();
  BackToTop.init();

  // UI Components
  Accordion.init();
  Tabs.init();
  FiltersDrawer.init();
  AnnouncementBar.init();

  // Forms
  FormValidation.init();
  Newsletter.init();
  PromoCode.init();

  // Products
  ProductCardColors.init();
  QuickView.init();

  // Premium UI Enhancements
  UIEnhancements.init();
  
  // PDP Sticky Bar
  PDPStickyBar.init();

  // Sync state
  State.syncCart();
  State.syncWishlist();

  // Page entrance animation
  document.body.classList.add('page-enter');

  console.log('%cMAISON', 'font-family:Georgia,serif;font-size:32px;font-weight:300;color:#C4A882;letter-spacing:0.3em');
  console.log('%cPremium Fashion Platform v1.0', 'font-size:11px;color:#7a7669;letter-spacing:0.1em');
});

/* ============================================================
   PDP STICKY BAR
   ============================================================ */
const PDPStickyBar = {
  init() {
    this.bar = document.getElementById('pdp-sticky-bar');
    this.mainAddBtn = document.getElementById('pdp-add-to-cart');
    if (!this.bar) return;

    // We can observe the pdp-info or main actions.
    const sentinel = document.getElementById('pdp-add-to-cart');
    if (!sentinel) return;

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        // If main button is out of view (above the viewport), show sticky bar
        if (entry.boundingClientRect.y < 0 && !entry.isIntersecting) {
          this.bar.classList.add('is-visible');
        } else {
          this.bar.classList.remove('is-visible');
        }
      });
    }, { threshold: 0 });

    this.observer.observe(sentinel);
  }
};
