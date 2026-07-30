/**
 * MAISON — Product Detail Page JavaScript
 * Handles: Gallery, Zoom, Size selection, Variant swapping, Reviews, Sticky bar
 */

'use strict';

/* ============================================================
   PRODUCT DATA (in production, fetched from API by ?id=)
   ============================================================ */
const PRODUCT_DATA = {
  id: 'p2',
  name: 'Silk Midi Dress',
  brand: 'MAISON',
  sku: 'MSN-D-0024',
  price: 7999,
  originalPrice: null,
  rating: 4.8,
  reviewCount: 48,
  description: `
    <p>Effortlessly elegant, our Silk Midi Dress is crafted from pure mulberry silk that drapes beautifully against the body. 
    The relaxed silhouette moves with you, making it perfect for both day and evening wear.</p>
    <p>Cut on a subtle bias for natural movement, with a V-neckline and delicate button placket down the front.</p>
  `,
  details: [
    '100% Mulberry Silk',
    'V-neckline with button placket',
    'Midi length — approx 115cm from shoulder',
    'Relaxed, bias-cut silhouette',
    'Available in 3 colourways',
  ],
  care: [
    'Dry clean recommended',
    'Hand wash at 30°C if needed',
    'Do not tumble dry',
    'Iron on low heat',
    'Store folded or on padded hanger',
  ],
  shipping: [
    'Free standard delivery on orders above ₹2,999',
    'Standard: 4–6 business days',
    'Express: 1–2 business days (₹299)',
    'Free returns within 30 days',
  ],
  colors: [
    { name: 'Dusty Rose', value: '#D4A5A5', images: [
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=85',
      'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=600&q=85',
      'https://images.unsplash.com/photo-1581044777550-4cfa60707c03?w=600&q=85',
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&q=85',
    ]},
    { name: 'Midnight', value: '#2D2D2D', images: [
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&q=85',
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=600&q=85',
    ]},
    { name: 'Champagne', value: '#C4A882', images: [
      'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=600&q=85',
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&q=85',
    ]},
  ],
  sizes: ['XS','S','M','L','XL'],
  soldOutSizes: ['XL'],
  tags: ['Dresses', 'Women', 'Silk', 'Occasion Wear'],
  reviews: [
    { name: 'Priya S.', rating: 5, date: '2024-05-12', size: 'S', text: 'Absolutely stunning dress. The silk is incredibly soft and the fit is perfect. I wore it to a wedding and received so many compliments.' },
    { name: 'Ananya M.', rating: 5, date: '2024-04-28', size: 'M', text: 'The quality far exceeds the price. Beautiful drape, exactly as pictured. Sizing is true to size — I\'m a 34 and M fits perfectly.' },
    { name: 'Ritu K.', rating: 4, date: '2024-04-15', size: 'S', text: 'Lovely dress, arrived beautifully packaged. The champagne colour is even more beautiful in person. Taking off one star as it does wrinkle easily.' },
  ],
};

let selectedColor = PRODUCT_DATA.colors[0];
let selectedSize = null;
let currentImageIndex = 0;

/* ============================================================
   GALLERY
   ============================================================ */
const Gallery = {
  images: [],
  mainImg: null,
  thumbsWrap: null,
  currentIndex: 0,

  init(images) {
    this.images = images;
    this.mainImg = document.getElementById('gallery-main-img');
    this.thumbsWrap = document.getElementById('gallery-thumbs');
    this.currentIndex = 0;
    this.render();
  },

  render() {
    if (this.mainImg) {
      this.mainImg.src = this.images[0];
      this.mainImg.alt = PRODUCT_DATA.name;
    }

    if (this.thumbsWrap) {
      this.thumbsWrap.innerHTML = this.images.map((img, i) => `
        <button class="gallery-thumb ${i===0?'active':''}" data-index="${i}" aria-label="Image ${i+1}">
          <img src="${img}" alt="${PRODUCT_DATA.name} ${i+1}" loading="lazy">
        </button>
      `).join('');

      this.thumbsWrap.querySelectorAll('.gallery-thumb').forEach(btn => {
        btn.addEventListener('click', () => this.setImage(parseInt(btn.dataset.index)));
      });
    }

    // Prev/Next buttons
    document.getElementById('gallery-prev')?.addEventListener('click', () => {
      this.setImage((this.currentIndex - 1 + this.images.length) % this.images.length);
    });
    document.getElementById('gallery-next')?.addEventListener('click', () => {
      this.setImage((this.currentIndex + 1) % this.images.length);
    });
  },

  setImage(index) {
    this.currentIndex = index;
    if (this.mainImg) {
      this.mainImg.style.opacity = '0';
      setTimeout(() => {
        this.mainImg.src = this.images[index];
        this.mainImg.style.opacity = '1';
      }, 120);
    }
    // Update thumbs
    document.querySelectorAll('.gallery-thumb').forEach((t, i) => {
      t.classList.toggle('active', i === index);
    });
  },

  // Touch swipe on mobile
  initSwipe() {
    const wrap = document.getElementById('gallery-main-wrap');
    if (!wrap) return;
    let startX = 0;
    wrap.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    wrap.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) {
        dx < 0
          ? this.setImage((this.currentIndex + 1) % this.images.length)
          : this.setImage((this.currentIndex - 1 + this.images.length) % this.images.length);
      }
    });
  },

  // Image zoom on hover (desktop)
  initZoom() {
    const wrap = document.getElementById('gallery-main-wrap');
    const img = document.getElementById('gallery-main-img');
    if (!wrap || !img) return;

    wrap.addEventListener('mousemove', (e) => {
      const rect = wrap.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      img.style.transformOrigin = `${x}% ${y}%`;
    });

    wrap.addEventListener('mouseenter', () => { img.style.transform = 'scale(1.8)'; });
    wrap.addEventListener('mouseleave', () => { img.style.transform = ''; img.style.transformOrigin = ''; });
  }
};

/* ============================================================
   COLOR SELECTOR
   ============================================================ */
const ColorSelector = {
  init() {
    document.querySelectorAll('.pdp-color-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const colorIndex = parseInt(btn.dataset.colorIndex);
        selectedColor = PRODUCT_DATA.colors[colorIndex];

        document.querySelectorAll('.pdp-color-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        document.getElementById('selected-color-name').textContent = selectedColor.name;
        Gallery.init(selectedColor.images);
      });
    });
  }
};

/* ============================================================
   SIZE SELECTOR
   ============================================================ */
const SizeSelector = {
  init() {
    document.querySelectorAll('.size-btn').forEach(btn => {
      if (btn.classList.contains('soldout')) return;

      btn.addEventListener('click', () => {
        selectedSize = btn.dataset.size;
        document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Update sticky bar
        const stickySize = document.getElementById('sticky-size-info');
        if (stickySize) stickySize.textContent = `Size: ${selectedSize}`;
      });
    });
  }
};

/* ============================================================
   ADD TO CART (PDP specific)
   ============================================================ */
function initAddToCart() {
  const btn = document.getElementById('pdp-add-to-cart');
  if (!btn) return;

  btn.addEventListener('click', () => {
    if (!selectedSize) {
      // Shake the size selector
      const sizeWrap = document.getElementById('size-selector');
      sizeWrap?.classList.add('shake');
      setTimeout(() => sizeWrap?.classList.remove('shake'), 600);

      // Scroll to size
      sizeWrap?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.Toast?.show('Select a Size', 'Please choose your size before adding to cart.', 'warning');
      return;
    }

    btn.classList.add('is-loading');

    setTimeout(() => {
      btn.classList.remove('is-loading');
      btn.classList.add('is-success');
      btn.innerHTML = `
        <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M20 6L9 17l-5-5"/></svg>
        Added to Cart
      `;

      window.Cart?.add({
        id: PRODUCT_DATA.id,
        name: PRODUCT_DATA.name,
        price: PRODUCT_DATA.price,
        image: selectedColor.images[0],
        brand: PRODUCT_DATA.brand,
        size: selectedSize,
        color: selectedColor.name,
      });

      setTimeout(() => {
        btn.classList.remove('is-success');
        btn.innerHTML = `Add to Cart`;
      }, 2500);
    }, 800);
  });
}

/* ============================================================
   QUANTITY
   ============================================================ */
function initQty() {
  let qty = 1;
  const display = document.getElementById('pdp-qty');
  const dec = document.getElementById('qty-dec');
  const inc = document.getElementById('qty-inc');

  dec?.addEventListener('click', () => { if (qty > 1) { qty--; if (display) display.textContent = qty; } });
  inc?.addEventListener('click', () => { if (qty < 10) { qty++; if (display) display.textContent = qty; } });
}

/* ============================================================
   STICKY BAR (mobile / on scroll)
   ============================================================ */
function initStickyBar() {
  const bar = document.getElementById('pdp-sticky-bar');
  const hero = document.getElementById('pdp-hero');
  if (!bar || !hero) return;

  const observer = new IntersectionObserver((entries) => {
    bar.classList.toggle('is-visible', !entries[0].isIntersecting);
  }, { threshold: 0 });

  observer.observe(hero);

  document.getElementById('sticky-add-cart')?.addEventListener('click', () => {
    document.getElementById('pdp-add-to-cart')?.click();
  });
}

/* ============================================================
   REVIEWS TABS
   ============================================================ */
function initReviews() {
  // Already handled by global Tabs, but we can render reviews
  const reviewsContainer = document.getElementById('reviews-list');
  if (!reviewsContainer) return;

  if (PRODUCT_DATA.reviews.length === 0) {
    reviewsContainer.innerHTML = '<div class="empty-state" style="padding:var(--space-10)"><div class="empty-title" style="font-size:var(--text-lg)">No reviews yet</div></div>';
    return;
  }

  reviewsContainer.innerHTML = PRODUCT_DATA.reviews.map(r => {
    const stars = Array.from({length:5}, (_,i) =>
      `<svg class="star ${i>=r.rating?'empty':''}" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`
    ).join('');

    return `
      <div class="review-card">
        <div class="review-header">
          <div class="reviewer-info">
            <div class="reviewer-avatar">${r.name[0]}</div>
            <div>
              <div class="reviewer-name">${r.name}</div>
              <div class="reviewer-date">${new Date(r.date).toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'})} · Size ${r.size}</div>
            </div>
          </div>
          <div class="stars">${stars}</div>
        </div>
        <p class="review-body">${r.text}</p>
      </div>
    `;
  }).join('');
}

/* ============================================================
   SIZE GUIDE MODAL
   ============================================================ */
function initSizeGuide() {
  const trigger = document.getElementById('size-guide-trigger');
  const overlay = document.getElementById('size-guide-overlay');
  const close = document.getElementById('size-guide-close');

  trigger?.addEventListener('click', () => { overlay?.classList.add('is-open'); document.body.style.overflow = 'hidden'; });
  close?.addEventListener('click', () => { overlay?.classList.remove('is-open'); document.body.style.overflow = ''; });
  overlay?.addEventListener('click', (e) => { if (e.target === overlay) { overlay.classList.remove('is-open'); document.body.style.overflow = ''; } });
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Render product info
  const titleEl = document.getElementById('pdp-title');
  const priceEl = document.getElementById('pdp-price');
  const descEl = document.getElementById('pdp-description');

  if (titleEl) titleEl.textContent = PRODUCT_DATA.name;
  if (priceEl) priceEl.textContent = `₹${PRODUCT_DATA.price.toLocaleString('en-IN')}`;
  if (descEl) descEl.innerHTML = PRODUCT_DATA.description;

  // Render color swatches
  const colorWrap = document.getElementById('color-swatches');
  if (colorWrap) {
    colorWrap.innerHTML = PRODUCT_DATA.colors.map((c, i) => `
      <button class="pdp-color-btn ${i===0?'active':''}" data-color-index="${i}" title="${c.name}"
        style="width:28px;height:28px;border-radius:50%;background:${c.value};border:2px solid transparent;outline:1.5px solid var(--color-border);outline-offset:2px;cursor:pointer;transition:all 150ms;flex-shrink:0"
      ></button>
    `).join('');
  }

  // Render sizes
  const sizeWrap = document.getElementById('size-selector');
  if (sizeWrap) {
    sizeWrap.innerHTML = PRODUCT_DATA.sizes.map(s => `
      <button class="size-btn ${PRODUCT_DATA.soldOutSizes.includes(s)?'soldout':''}" data-size="${s}" ${PRODUCT_DATA.soldOutSizes.includes(s)?'disabled':''}>
        ${s}
        ${PRODUCT_DATA.soldOutSizes.includes(s) ? '<span class="sr-only">(Sold Out)</span>' : ''}
      </button>
    `).join('');
  }

  // Init modules
  Gallery.init(selectedColor.images);
  Gallery.initSwipe();
  // Gallery.initZoom(); // Optional — desktop only
  ColorSelector.init();
  SizeSelector.init();
  initAddToCart();
  initQty();
  initStickyBar();
  initReviews();
  initSizeGuide();

  // Rating bar
  const ratingEl = document.getElementById('pdp-rating');
  if (ratingEl) ratingEl.textContent = PRODUCT_DATA.rating.toFixed(1);
  const reviewCountEl = document.getElementById('pdp-review-count');
  if (reviewCountEl) reviewCountEl.textContent = `(${PRODUCT_DATA.reviewCount} reviews)`;
});

/* ============================================================
   SHAKE ANIMATION (CSS injected)
   ============================================================ */
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake {
    0%,100%{transform:translateX(0)}
    20%{transform:translateX(-8px)}
    40%{transform:translateX(8px)}
    60%{transform:translateX(-5px)}
    80%{transform:translateX(5px)}
  }
  .shake { animation: shake 0.5s ease both; }
`;
document.head.appendChild(shakeStyle);
