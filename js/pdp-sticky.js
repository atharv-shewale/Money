
/* ============================================================
   PDP STICKY BAR
   ============================================================ */
const PDPStickyBar = {
  init() {
    this.bar = document.getElementById('pdp-sticky-bar');
    this.mainAddBtn = document.getElementById('add-to-cart-btn'); // wait, what's the id in product.html? Let's check it.
    if (!this.bar) return;

    // We can observe the pdp-info or main actions.
    const sentinel = document.querySelector('.pdp-actions');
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
