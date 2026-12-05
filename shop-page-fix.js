/* Shop All sorting and white shop-card text. */
(() => {
  'use strict';
  if (document.body.dataset.page !== 'shop') return;

  const main = document.querySelector('.main');
  const grid = main?.querySelector('.products-grid, .evo-product-grid');
  if (!main || !grid) return;

  const toolbar = document.createElement('section');
  toolbar.className = 'collection-toolbar collection-toolbar-sort-only';
  toolbar.setAttribute('aria-label', 'Sort the collection');

  const sortWrap = document.createElement('label');
  sortWrap.className = 'collection-sort';
  const sortTitle = document.createElement('span');
  sortTitle.textContent = 'SORT';
  const sort = document.createElement('select');
  sort.setAttribute('aria-label', 'Sort products');
  [['featured', 'Featured'], ['low-high', 'Price: Low to High'], ['high-low', 'Price: High to Low'], ['newest', 'Newest']].forEach(([value, label]) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    sort.append(option);
  });
  sortWrap.append(sortTitle, sort);
  toolbar.append(sortWrap);
  grid.before(toolbar);

  const products = Array.isArray(window.products) ? window.products : [];
  const entries = [...grid.children].map((card, index) => {
    const link = card.querySelector('a[href*="product.html"]');
    const id = Number(new URL(link?.href || location.href).searchParams.get('id'));
    return { card, index, product: products.find(item => Number(item.id) === id) };
  });

  sort.addEventListener('change', () => {
    const mode = sort.value;
    const shown = [...entries].sort((a, b) => {
      if (mode === 'low-high') return (a.product?.price ?? 0) - (b.product?.price ?? 0);
      if (mode === 'high-low') return (b.product?.price ?? 0) - (a.product?.price ?? 0);
      if (mode === 'newest') return (b.product?.id ?? 0) - (a.product?.id ?? 0);
      return a.index - b.index;
    });
    shown.forEach(entry => grid.append(entry.card));
  });
})();
