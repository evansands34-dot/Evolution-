/* Evo storefront cart feedback and compact checkout overrides. */
(() => {
  'use strict';

  function showAddedToCart() {
    const existing = document.querySelector('.cart-added-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'cart-added-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.textContent = 'Added to cart';
    document.body.append(toast);

    window.setTimeout(() => toast.remove(), 1800);
  }

  document.addEventListener('click', event => {
    const button = event.target instanceof Element
      ? event.target.closest('[data-add]')
      : null;
    if (!button) return;

    window.setTimeout(showAddedToCart, 0);
  }, true);

  const style = document.createElement('style');
  style.textContent = `
    .cart-added-toast {
      position: fixed;
      left: 50%;
      bottom: 24px;
      z-index: 100001;
      transform: translateX(-50%);
      min-width: 150px;
      padding: 12px 18px;
      color: #fff;
      background: #171717;
      border: 1px solid #4a4a4a;
      border-radius: 999px;
      box-shadow: 0 10px 30px rgba(0,0,0,.55);
      text-align: center;
      font-weight: 800;
      font-size: .92rem;
      pointer-events: none;
      animation: cart-toast-in .18s ease-out;
    }
    @keyframes cart-toast-in {
      from { opacity: 0; transform: translate(-50%, 8px); }
      to { opacity: 1; transform: translate(-50%, 0); }
    }
    .compact-checkout-item {
      grid-template-columns: 40px minmax(0,1fr) auto !important;
      gap: 8px !important;
      padding: 7px !important;
    }
    .compact-checkout-item img {
      width: 40px !important;
      height: 40px !important;
      max-width: 40px !important;
    }
    @media (max-width: 480px) {
      .compact-checkout-item { grid-template-columns: 36px minmax(0,1fr) auto !important; }
      .compact-checkout-item img { width: 36px !important; height: 36px !important; max-width: 36px !important; }
    }
  `;
  document.head.append(style);
})();
