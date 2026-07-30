/**
 * MAISON — Shop Page JavaScript
 * Handles: Filters, Sorting, Grid/List toggle, Pagination, Quick View
 */

'use strict';

/* ============================================================
   DEMO PRODUCT DATA
   ============================================================ */
const PRODUCTS = [
  { id:'p1',  name:'Relaxed Linen Shirt',       price:3499, originalPrice:null,  category:'shirts', gender:'men',   badge:'new',        rating:4.2, reviews:23,  colors:['#E8E0D5','#B5BEC9','#2D2D2D'], sizes:['XS','S','M','L','XL'], image:'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&q=80', inStock:true },
  { id:'p2',  name:'Silk Midi Dress',            price:7999, originalPrice:null,  category:'dresses', gender:'women', badge:'bestseller', rating:4.8, reviews:48,  colors:['#D4A5A5','#2D2D2D','#C4A882'], sizes:['XS','S','M','L'],     image:'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&q=80', inStock:true },
  { id:'p3',  name:'Tailored Wide-Leg Trouser',  price:4999, originalPrice:null,  category:'trousers', gender:'women', badge:'new',       rating:4.5, reviews:31,  colors:['#2D2D2D','#C4A882','#F5F0E8'], sizes:['XS','S','M','L','XL'], image:'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500&q=80', inStock:true },
  { id:'p4',  name:'Structured Blazer',           price:8799, originalPrice:10999, category:'outerwear', gender:'women', badge:'sale',     rating:4.6, reviews:19,  colors:['#2D2D2D','#F5F0E8'],           sizes:['S','M','L','XL'],     image:'https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?w=500&q=80', inStock:true },
  { id:'p5',  name:'Merino Knit Pullover',        price:5499, originalPrice:null,  category:'knitwear', gender:'both',  badge:null,        rating:4.7, reviews:62,  colors:['#C4A882','#7B8B6F','#2D2D2D','#F5F0E8'], sizes:['XS','S','M','L','XL'], image:'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=500&q=80', inStock:true },
  { id:'b1',  name:'Classic Linen Co-ord Set',   price:6499, originalPrice:null,  category:'sets', gender:'women',   badge:'bestseller', rating:4.9, reviews:127, colors:['#E8E0D5','#7B8B6F'],           sizes:['XS','S','M','L'],     image:'https://images.unsplash.com/photo-1617952739569-8dfb5b240234?w=500&q=80', inStock:true },
  { id:'b2',  name:'Slim Fit Chinos',             price:3799, originalPrice:null,  category:'trousers', gender:'men', badge:null,         rating:4.3, reviews:44,  colors:['#C4A882','#2D2D2D','#7B8B6F'], sizes:['28','30','32','34','36'], image:'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&q=80', inStock:true },
  { id:'b3',  name:'Cotton Oversized Tee',       price:1999, originalPrice:null,  category:'tees', gender:'both',    badge:null,         rating:4.4, reviews:88,  colors:['#F5F0E8','#2D2D2D','#B5BEC9','#C4A882'], sizes:['S','M','L','XL','XXL'], image:'https://images.unsplash.com/photo-1612336307429-8a898d10e223?w=500&q=80', inStock:true },
  { id:'b4',  name:'Wrap Maxi Dress',            price:8499, originalPrice:null,  category:'dresses', gender:'women', badge:'limited',   rating:4.8, reviews:35,  colors:['#D4A5A5','#2D2D2D'],           sizes:['XS','S','M','L'],     image:'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=500&q=80', inStock:true },
  { id:'p6',  name:'Oxford Button-Down Shirt',   price:4299, originalPrice:null,  category:'shirts', gender:'men',   badge:null,         rating:4.5, reviews:56,  colors:['#F5F0E8','#B5BEC9','#E8D5C4'], sizes:['S','M','L','XL','XXL'], image:'https://images.unsplash.com/photo-1594938298603-c8148e4c6a5f?w=500&q=80', inStock:true },
  { id:'p7',  name:'Pleated Midi Skirt',         price:4799, originalPrice:5999,  category:'skirts', gender:'women', badge:'sale',       rating:4.3, reviews:29,  colors:['#E8D5C4','#2D2D2D'],           sizes:['XS','S','M','L'],     image:'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=500&q=80', inStock:true },
  { id:'p8',  name:'Technical Cargo Trousers',   price:6999, originalPrice:null,  category:'trousers', gender:'men', badge:'new',        rating:4.6, reviews:17,  colors:['#2D2D2D','#7B8B6F'],           sizes:['28','30','32','34'],   image:'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=500&q=80', inStock:false },
];

/* ============================================================
   SHOP STATE
   ============================================================ */
const ShopState = {
  products: [...PRODUCTS],
  filters: {
    category: '',
    gender: '',
    size: '',
    color: '',
    priceMin: 0,
    priceMax: 25000,
    inStockOnly: false,
    badge: '',
  },
  sort: 'newest',
  view: 'grid', // grid | list
  page: 1,
  perPage: 12,

  get filtered() {
    let items = [...this.products];

    if (this.filters.category) items = items.filter(p => p.category === this.filters.category);
    if (this.filters.gender && this.filters.gender !== 'both') items = items.filter(p => p.gender === this.filters.gender || p.gender === 'both');
    if (this.filters.size) items = items.filter(p => p.sizes && p.sizes.map(s => s.toLowerCase()).includes(this.filters.size));
    if (this.filters.color) items = items.filter(p => p.colors && p.colors.some(c => {
      // Just a mock check since colors are hex codes in DB, we'll assume any selected color matches if the array has items for demo purposes
      return true; 
    }));
    if (this.filters.inStockOnly) items = items.filter(p => p.inStock);
    if (this.filters.badge) items = items.filter(p => p.badge === this.filters.badge);
    items = items.filter(p => p.price >= this.filters.priceMin && p.price <= this.filters.priceMax);

    // Sort
    switch (this.sort) {
      case 'price-asc':    items.sort((a,b) => a.price - b.price); break;
      case 'price-desc':   items.sort((a,b) => b.price - a.price); break;
      case 'rating':       items.sort((a,b) => b.rating - a.rating); break;
      case 'popular':      items.sort((a,b) => b.reviews - a.reviews); break;
      case 'newest':       // Fall through — default order = newest
      default: break;
    }
    return items;
  },

  get paginated() {
    const start = (this.page - 1) * this.perPage;
    return this.filtered.slice(start, start + this.perPage);
  }
};

/* ============================================================
   RENDER PRODUCT GRID
   ============================================================ */
function renderProductCard(product) {
  const discountPct = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  const badgeHTML = product.badge ? (() => {
    const map = { new: 'badge-new', bestseller: 'badge-bestseller', sale: 'badge-sale', limited: 'badge-limited' };
    const label = { new: 'New', bestseller: 'Bestseller', sale: `−${discountPct}%`, limited: 'Limited' };
    return `<div class="product-card-badges"><span class="badge ${map[product.badge] || ''}">${label[product.badge] || product.badge}</span></div>`;
  })() : '';

  const colorSwatches = product.colors.map((c, i) =>
    `<span class="color-swatch ${i===0?'active':''}" style="background:${c}" title="${c}"></span>`
  ).join('');

  const starsHTML = (() => {
    const full = Math.floor(product.rating);
    return Array.from({length:5}, (_,i) =>
      `<svg class="star ${i>=full?'empty':''}" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`
    ).join('');
  })();

  return `
    <article class="product-card reveal">
      <div class="product-card-image-wrap">
        <img class="product-card-image" src="${product.image}" alt="${product.name}" loading="lazy">
        ${badgeHTML}
        ${!product.inStock ? '<div class="product-card-badges" style="bottom:unset;top:var(--space-3)"><span class="badge badge-soldout">Sold Out</span></div>' : ''}
        <div class="product-card-actions">
          ${product.inStock
            ? `<button class="product-card-quick-add" data-add-to-cart="${product.id}" data-product-name="${product.name}" data-product-price="${product.price}" data-product-brand="MAISON">Quick Add</button>`
            : `<button class="product-card-quick-add" disabled style="opacity:0.5;cursor:not-allowed">Sold Out</button>`
          }
          <button class="product-card-wishlist" data-wishlist-id="${product.id}" data-wishlist-name="${product.name}" aria-label="Add to wishlist">
            <svg width="15" height="15" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
          </button>
        </div>
      </div>
      <a href="product.html?id=${product.id}" class="product-card-info">
        <div class="product-card-name">${product.name}</div>
        <div class="product-card-price">
          <span class="price-current">₹${product.price.toLocaleString('en-IN')}</span>
          ${product.originalPrice ? `<span class="price-original">₹${product.originalPrice.toLocaleString('en-IN')}</span>` : ''}
          ${discountPct ? `<span class="price-discount">−${discountPct}%</span>` : ''}
        </div>
        <div class="product-card-colors">${colorSwatches}</div>
        ${product.reviews > 0 ? `
          <div class="star-rating">
            <div class="stars">${starsHTML}</div>
            <span class="star-count">(${product.reviews})</span>
          </div>` : ''}
      </a>
    </article>
  `;
}

function renderGrid() {
  const grid = document.getElementById('product-grid');
  const count = document.getElementById('product-count');
  const empty = document.getElementById('grid-empty');

  if (!grid) return;

  const items = ShopState.paginated;
  const total = ShopState.filtered.length;

  if (count) count.textContent = `${total} ${total === 1 ? 'product' : 'products'}`;

  // Fake delay for skeleton loader to give an enterprise feel
  grid.innerHTML = Array.from({length: Math.min(items.length || 4, ShopState.perPage)}).map(() => `
    <article class="product-card">
      <div class="product-card-image-wrap skeleton skeleton-img"></div>
      <div class="product-card-info" style="padding-top:var(--space-3)">
        <div class="skeleton skeleton-text short"></div>
        <div class="skeleton skeleton-text" style="width:40%"></div>
      </div>
    </article>
  `).join('');

  if (empty) empty.style.display = 'none';

  setTimeout(() => {
    if (items.length === 0) {
      grid.innerHTML = '';
      if (empty) empty.style.display = 'flex';
      return;
    }

    if (empty) empty.style.display = 'none';
    grid.innerHTML = items.map(renderProductCard).join('');

    // Re-initialize scroll reveal for new items
    if (typeof ScrollReveal !== 'undefined') ScrollReveal.init();

    // Re-run wishlist sync
    if (typeof State !== 'undefined') State.syncWishlist();

    renderPagination(total);
  }, 400); // 400ms skeleton display
}

function renderPagination(total) {
  const wrap = document.getElementById('pagination-wrap');
  if (!wrap) return;

  const pages = Math.ceil(total / ShopState.perPage);
  if (pages <= 1) { wrap.innerHTML = ''; return; }

  let html = `
    <button class="page-btn" id="pag-prev" aria-label="Previous page" ${ShopState.page <= 1 ? 'disabled' : ''}>
      <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M15 18l-6-6 6-6"/></svg>
    </button>
  `;

  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || (i >= ShopState.page - 1 && i <= ShopState.page + 1)) {
      html += `<button class="page-btn ${i === ShopState.page ? 'active' : ''}" data-page="${i}">${i}</button>`;
    } else if (i === ShopState.page - 2 || i === ShopState.page + 2) {
      html += `<span style="padding:0 var(--space-1);color:var(--color-ink-tertiary)">…</span>`;
    }
  }

  html += `
    <button class="page-btn" id="pag-next" aria-label="Next page" ${ShopState.page >= pages ? 'disabled' : ''}>
      <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M9 18l6-6-6-6"/></svg>
    </button>
  `;

  wrap.innerHTML = `<div class="pagination">${html}</div>`;

  // Events
  wrap.querySelectorAll('[data-page]').forEach(btn => {
    btn.addEventListener('click', () => {
      ShopState.page = parseInt(btn.dataset.page);
      renderGrid();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  document.getElementById('pag-prev')?.addEventListener('click', () => {
    if (ShopState.page > 1) { ShopState.page--; renderGrid(); }
  });

  document.getElementById('pag-next')?.addEventListener('click', () => {
    const pages = Math.ceil(ShopState.filtered.length / ShopState.perPage);
    if (ShopState.page < pages) { ShopState.page++; renderGrid(); }
  });
}

/* ============================================================
   FILTER CHIPS (active filters display)
   ============================================================ */
function renderActiveFilters() {
  const wrap = document.getElementById('active-filters');
  if (!wrap) return;

  const chips = [];
  const f = ShopState.filters;

  if (f.category) chips.push({ label: f.category, key: 'category' });
  if (f.gender)   chips.push({ label: f.gender, key: 'gender' });
  if (f.size)     chips.push({ label: `Size: ${f.size.toUpperCase()}`, key: 'size' });
  if (f.color)    chips.push({ label: `Color: ${f.color}`, key: 'color' });
  if (f.badge)    chips.push({ label: f.badge, key: 'badge' });
  if (f.inStockOnly) chips.push({ label: 'In Stock', key: 'inStockOnly' });
  if (f.priceMax < 25000) chips.push({ label: `Under ₹${f.priceMax.toLocaleString('en-IN')}`, key: 'priceMax' });

  if (chips.length === 0) {
    wrap.innerHTML = '';
    return;
  }

  wrap.innerHTML = chips.map(c => `
    <button class="chip" data-filter-key="${c.key}">
      ${c.label}
      <span class="chip-remove">
        <svg width="10" height="10" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2.5" stroke-linecap="round" d="M18 6L6 18M6 6l12 12"/></svg>
      </span>
    </button>
  `).join('');

  // Clear chip handlers
  wrap.querySelectorAll('[data-filter-key]').forEach(chip => {
    chip.addEventListener('click', () => {
      const key = chip.dataset.filterKey;
      if (key === 'inStockOnly') ShopState.filters.inStockOnly = false;
      else if (key === 'priceMax') {
        ShopState.filters.priceMax = 25000;
        const slider = document.getElementById('price-slider');
        const val = document.getElementById('price-slider-val');
        if (slider) slider.value = 25000;
        if (val) val.textContent = '₹25000';
      }
      else ShopState.filters[key] = '';
      ShopState.page = 1;
      renderGrid();
      renderActiveFilters();
      // Reset corresponding input
      const input = document.querySelector(`[data-filter="${key}"]`);
      if (input) { input.value = ''; input.checked = false; }
    });
  });
}

/* ============================================================
   SORT HANDLER
   ============================================================ */
function initSort() {
  const select = document.getElementById('sort-select');
  if (!select) return;
  select.addEventListener('change', () => {
    ShopState.sort = select.value;
    ShopState.page = 1;
    renderGrid();
  });
}

/* ============================================================
   FILTER HANDLERS
   ============================================================ */
function initFilters() {
  // Category buttons
  document.querySelectorAll('[data-filter="category"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.filterValue;
      ShopState.filters.category = ShopState.filters.category === val ? '' : val;
      ShopState.page = 1;
      // Toggle active state
      document.querySelectorAll('[data-filter="category"]').forEach(b => b.classList.toggle('active', b.dataset.filterValue === ShopState.filters.category));
      renderGrid();
      renderActiveFilters();
    });
  });

  // Gender
  document.querySelectorAll('[data-filter="gender"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.filterValue;
      ShopState.filters.gender = ShopState.filters.gender === val ? '' : val;
      ShopState.page = 1;
      document.querySelectorAll('[data-filter="gender"]').forEach(b => b.classList.toggle('active', b.dataset.filterValue === ShopState.filters.gender));
      renderGrid();
      renderActiveFilters();
    });
  });

  // In stock toggle
  const stockToggle = document.getElementById('filter-instock');
  if (stockToggle) {
    stockToggle.addEventListener('change', () => {
      ShopState.filters.inStockOnly = stockToggle.checked;
      ShopState.page = 1;
      renderGrid();
      renderActiveFilters();
    });
  }

  // Generic Chip Filters (Size, Color, Badge)
  ['size', 'color', 'badge'].forEach(filterType => {
    document.querySelectorAll(`[data-filter="${filterType}"]`).forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.filterValue;
        ShopState.filters[filterType] = ShopState.filters[filterType] === val ? '' : val;
        ShopState.page = 1;
        document.querySelectorAll(`[data-filter="${filterType}"]`).forEach(b => b.classList.toggle('active', b.dataset.filterValue === ShopState.filters[filterType]));
        renderGrid();
        renderActiveFilters();
      });
    });
  });

  // Price Slider
  const priceSlider = document.getElementById('price-slider');
  const priceVal = document.getElementById('price-slider-val');
  if (priceSlider) {
    priceSlider.addEventListener('input', () => {
      if (priceVal) priceVal.textContent = `₹${parseInt(priceSlider.value).toLocaleString('en-IN')}`;
    });
    priceSlider.addEventListener('change', () => {
      ShopState.filters.priceMax = parseInt(priceSlider.value) || 25000;
      ShopState.page = 1;
      renderGrid();
      renderActiveFilters();
    });
  }

  // Clear all
  document.getElementById('clear-all-filters')?.addEventListener('click', () => {
    ShopState.filters = { category:'', gender:'', size:'', color:'', priceMin:0, priceMax:25000, inStockOnly:false, badge:'' };
    ShopState.page = 1;
    document.querySelectorAll('[data-filter]').forEach(el => { el.classList.remove('active'); });
    if (stockToggle) stockToggle.checked = false;
    if (priceSlider) { priceSlider.value = 25000; if (priceVal) priceVal.textContent = '₹25000'; }
    renderGrid();
    renderActiveFilters();
  });
}

/* ============================================================
   GRID / LIST VIEW TOGGLE
   ============================================================ */
function initViewToggle() {
  const gridBtn = document.getElementById('view-grid');
  const listBtn = document.getElementById('view-list');
  const grid = document.getElementById('product-grid');

  gridBtn?.addEventListener('click', () => {
    ShopState.view = 'grid';
    grid?.classList.remove('product-grid-list');
    gridBtn.classList.add('active');
    listBtn?.classList.remove('active');
  });

  listBtn?.addEventListener('click', () => {
    ShopState.view = 'list';
    grid?.classList.add('product-grid-list');
    listBtn.classList.add('active');
    gridBtn?.classList.remove('active');
  });
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initSort();
  initFilters();
  initViewToggle();
  renderGrid();
});
