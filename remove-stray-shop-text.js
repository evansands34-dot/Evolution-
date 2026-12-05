/* Remove stray purple category text injected outside the collection toolbar. */
(() => {
  'use strict';
  if (document.body.dataset.page !== 'shop') return;

  const removeStrayText = () => {
    const text = 'all itemsfootwearapparel';
    document.querySelectorAll('body[data-page="shop"] h1, body[data-page="shop"] h2, body[data-page="shop"] h3, body[data-page="shop"] p, body[data-page="shop"] div, body[data-page="shop"] span').forEach(node => {
      if (node.closest('#shopCategoryToolbar, .collection-toolbar, .topbar, .top-nav, .main-header')) return;
      if (node.children.length === 0 && node.textContent.trim().toLowerCase().replace(/\s+/g, '') === text) node.remove();
    });
  };

  removeStrayText();
  const observer = new MutationObserver(removeStrayText);
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
})();
