/**
 * MAISON — Checkout JavaScript
 * Multi-step checkout: Contact → Shipping → Payment
 */
'use strict';

let currentStep = 1;
const TOTAL_STEPS = 3;

const steps = {
  1: 'contact',
  2: 'shipping',
  3: 'payment',
};

/* ============================================================
   STEP NAVIGATION
   ============================================================ */
function goToStep(n) {
  if (n < 1 || n > TOTAL_STEPS) return;
  currentStep = n;

  // Update panels
  document.querySelectorAll('.checkout-step-panel').forEach(panel => {
    const step = parseInt(panel.dataset.step);
    panel.classList.toggle('active', step === n);
    panel.style.display = step === n ? 'block' : 'none';
  });

  // Update progress indicators
  document.querySelectorAll('.progress-step').forEach(el => {
    const s = parseInt(el.dataset.step);
    el.classList.toggle('is-complete', s < n);
    el.classList.toggle('is-active', s === n);
    el.classList.toggle('is-upcoming', s > n);
  });

  // Update progress bar fill
  const fill = document.getElementById('checkout-progress-fill');
  if (fill) fill.style.width = `${((n - 1) / (TOTAL_STEPS - 1)) * 100}%`;

  // Scroll to top of checkout
  document.getElementById('checkout-main')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  // Update page title
  const titles = { 1: 'Contact', 2: 'Shipping', 3: 'Payment' };
  document.getElementById('checkout-step-title').textContent = titles[n] || '';
}

/* ============================================================
   STEP 1 → 2: Contact validation
   ============================================================ */
function proceedToShipping() {
  const email = document.getElementById('contact-email')?.value.trim();
  const phone = document.getElementById('contact-phone')?.value.trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showFieldError('contact-email', 'Please enter a valid email address');
    return;
  }
  if (!phone || phone.length < 10) {
    showFieldError('contact-phone', 'Please enter a valid phone number');
    return;
  }

  // Update summary
  document.getElementById('summary-email').textContent = email;
  goToStep(2);
}

/* ============================================================
   STEP 2 → 3: Shipping validation
   ============================================================ */
function proceedToPayment() {
  const required = ['ship-name', 'ship-address', 'ship-city', 'ship-pincode', 'ship-state'];
  let valid = true;

  required.forEach(id => {
    const input = document.getElementById(id);
    if (!input || !input.value.trim()) {
      showFieldError(id, 'This field is required');
      valid = false;
    } else {
      clearFieldError(id);
    }
  });

  if (!valid) return;

  // Update summary
  const name = document.getElementById('ship-name')?.value;
  const address = document.getElementById('ship-address')?.value;
  const city = document.getElementById('ship-city')?.value;
  const pincode = document.getElementById('ship-pincode')?.value;
  const state = document.getElementById('ship-state')?.value;

  document.getElementById('summary-address').textContent = `${address}, ${city}, ${state} ${pincode}`;
  document.getElementById('summary-name').textContent = name;
  goToStep(3);
}

/* ============================================================
   STEP 3: Place Order
   ============================================================ */
function placeOrder() {
  const btn = document.getElementById('place-order-btn');
  if (btn) {
    btn.classList.add('is-loading');
    btn.disabled = true;
  }

  // Simulate payment processing
  setTimeout(() => {
    // Clear cart
    window.State?.setCart([]);

    // Redirect to success
    window.location.href = 'order-success.html?order=MSN240528001';
  }, 2000);
}

/* ============================================================
   FORM HELPERS
   ============================================================ */
function showFieldError(id, msg) {
  const input = document.getElementById(id);
  if (!input) return;
  input.classList.add('is-error');
  let errEl = input.parentElement.querySelector('.form-error');
  if (!errEl) {
    errEl = document.createElement('div');
    errEl.className = 'form-error';
    input.parentElement.appendChild(errEl);
  }
  errEl.innerHTML = `<svg width="12" height="12" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg> ${msg}`;
  errEl.style.display = 'flex';
}

function clearFieldError(id) {
  const input = document.getElementById(id);
  if (!input) return;
  input.classList.remove('is-error');
  const errEl = input.parentElement.querySelector('.form-error');
  if (errEl) errEl.style.display = 'none';
}

/* ============================================================
   PINCODE LOOKUP (simulated)
   ============================================================ */
function initPincodeLookup() {
  const pincodeInput = document.getElementById('ship-pincode');
  if (!pincodeInput) return;

  pincodeInput.addEventListener('blur', () => {
    const pincode = pincodeInput.value.trim();
    if (pincode.length === 6) {
      // Simulate pincode lookup
      const cityInput = document.getElementById('ship-city');
      const stateInput = document.getElementById('ship-state');
      // Demo data
      const pincodeData = {
        '110001': { city: 'New Delhi', state: 'Delhi' },
        '400001': { city: 'Mumbai', state: 'Maharashtra' },
        '560001': { city: 'Bengaluru', state: 'Karnataka' },
        '600001': { city: 'Chennai', state: 'Tamil Nadu' },
      };
      const data = pincodeData[pincode];
      if (data) {
        if (cityInput && !cityInput.value) cityInput.value = data.city;
        if (stateInput && !stateInput.value) stateInput.value = data.state;
      }
    }
  });
}

/* ============================================================
   PAYMENT METHOD TOGGLE
   ============================================================ */
function initPaymentMethods() {
  document.querySelectorAll('.payment-method-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.payment-method-btn').forEach(b => {
        b.classList.remove('active');
        const panel = document.getElementById(b.dataset.panel);
        if (panel) panel.style.display = 'none';
      });
      btn.classList.add('active');
      const panel = document.getElementById(btn.dataset.panel);
      if (panel) panel.style.display = 'block';
    });
  });
}

/* ============================================================
   RENDER ORDER SUMMARY (from cart state)
   ============================================================ */
function renderCheckoutSummary() {
  const items = window.State?.cart || [];
  const itemsEl = document.getElementById('checkout-items-list');

  if (!itemsEl) return;

  if (items.length === 0) {
    itemsEl.innerHTML = '<div class="text-sm text-tertiary text-center" style="padding:var(--space-4)">No items in cart</div>';
    return;
  }

  itemsEl.innerHTML = items.map(item => `
    <div style="display:flex;gap:var(--space-3);padding:var(--space-3) 0;border-bottom:1px solid var(--color-border)">
      <div style="position:relative;flex-shrink:0">
        <img src="${item.image || 'https://placehold.co/60x80/f3f1ec/7a7669?text=IMG'}" alt="${item.name}" style="width:60px;height:80px;object-fit:cover;border-radius:var(--radius-sm)">
        <span style="position:absolute;top:-6px;right:-6px;width:20px;height:20px;background:var(--color-ink-secondary);color:var(--color-canvas);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:600">${item.qty}</span>
      </div>
      <div style="flex:1;min-width:0">
        <div style="font-size:var(--text-xs);font-weight:500;margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${item.name}</div>
        <div style="font-size:var(--text-xs);color:var(--color-ink-tertiary)">${[item.color, item.size].filter(Boolean).join(' · ')}</div>
      </div>
      <span style="font-family:var(--font-mono);font-size:var(--text-xs);font-weight:600;flex-shrink:0">₹${(item.price * item.qty).toLocaleString('en-IN')}</span>
    </div>
  `).join('');

  const subtotal = window.Cart?.total() || 0;
  const shipping = subtotal >= 2999 ? 0 : 99;
  const tax = Math.round(subtotal * 0.12);
  const total = subtotal + shipping;

  document.getElementById('checkout-subtotal').textContent = `₹${subtotal.toLocaleString('en-IN')}`;
  document.getElementById('checkout-shipping').textContent = shipping === 0 ? 'FREE' : `₹${shipping}`;
  document.getElementById('checkout-tax').textContent = `₹${tax.toLocaleString('en-IN')}`;
  document.getElementById('checkout-total').textContent = `₹${total.toLocaleString('en-IN')}`;
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  goToStep(1);
  initPincodeLookup();
  initPaymentMethods();
  renderCheckoutSummary();

  // CTA buttons
  document.getElementById('btn-to-shipping')?.addEventListener('click', proceedToShipping);
  document.getElementById('btn-to-payment')?.addEventListener('click', proceedToPayment);
  document.getElementById('place-order-btn')?.addEventListener('click', placeOrder);

  // Back buttons
  document.getElementById('btn-back-to-contact')?.addEventListener('click', () => goToStep(1));
  document.getElementById('btn-back-to-shipping')?.addEventListener('click', () => goToStep(2));
});
