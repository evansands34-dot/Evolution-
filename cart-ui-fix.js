/* Load after evo.js: show feedback whenever a product add button is pressed. */
(() => {
  'use strict';

  document.addEventListener('click', event => {
    const button = event.target instanceof Element
      ? event.target.closest('[data-add]')
      : null;
    if (!button) return;

    window.setTimeout(() => {
      document.querySelector('.cart-added-toast')?.remove();
      const toast = document.createElement('div');
      toast.className = 'cart-added-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.textContent = 'Added to cart';
      document.body.append(toast);
      window.setTimeout(() => toast.remove(), 2200);
    }, 0);
  }, true);
})();
