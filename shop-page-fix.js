/* Shop All collection filters and sorting, matching the storefront's compact pill toolbar. */
(() => {
  'use strict';
  if (document.body.dataset.page !== 'shop') return;

  const main = document.querySelector('.main');
  const grid = main?.querySelector('.products-grid, .evo-product-grid');
  if (!main || !grid) return;

  const products = Array.isArray(window.products) ? window.products : [];
  const params = new URLSearchParams(location.search);
  const categoryButtons = [
    ['all', 'ALL'], ['sneakers', 'SNEAKERS'], ['hoodies', 'HOODIES'], ['tees', 'TEES'],
    ['bottoms', 'BOTTOMS'], ['jackets', 'JACKETS'], ['accessories', 'ACCESSORIES']
  ];
  const toolbar = document.createElement('section');
  toolbar.className = 'collection-toolbar';
  toolbar.setAttribute('aria-label', 'Filter and sort the collection');
  const categories = document.createElement('div');
  categories.className = 'collection-categories';
  categories.setAttribute('role', 'group');
  categories.setAttribute('aria-label', 'Filter by category');
  const currentCategory = (params.get('category') || 'all').toLowerCase();

  categoryButtons.forEach(([key, text]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'collection-filter';
    button.textContent = text;
    button.dataset.category = key;
    button.setAttribute('aria-pressed', String(currentCategory === key));
    categories.append(button);
  });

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
  toolbar.append(categories, sortWrap);
  grid.before(toolbar);

  const cards = [...grid.children];
  const productForCard = card => {
    const link = card.querySelector('a[href*="product.html"]');
    const id = Number(new URL(link?.href || location.href).searchParams.get('id'));
    return products.find(product => Number(product.id) === id);
  };
  const entries = cards.map((card, index) => ({ card, index, product: productForCard(card) }));
  const matchesCategory = (product, key) => {
    if (key === 'all') return true;
    const text = `${product?.category || ''} ${product?.name || ''} ${product?.description || ''}`.toLowerCase();
    if (key === 'sneakers') return /footwear|shoe|sneaker|trainer|boot/.test(text);
    if (key === 'hoodies') return /hoodie/.test(text);
    if (key === 'tees') return /t-?shirt|tee/.test(text);
    if (key === 'bottoms') return /jogger|pant|short/.test(text);
    if (key === 'jackets') return /jacket/.test(text);
    return /accessor/.test(text);
  };

  function render() {
    const selected = categories.querySelector('[aria-pressed="true"]')?.dataset.category || 'all';
    const mode = sort.value;
    const shown = entries.filter(entry => matchesCategory(entry.product, selected));
    shown.sort((a, b) => {
      if (mode === 'low-high') return (a.product?.price ?? 0) - (b.product?.price ?? 0);
      if (mode === 'high-low') return (b.product?.price ?? 0) - (a.product?.price ?? 0);
      if (mode === 'newest') return (b.product?.id ?? 0) - (a.product?.id ?? 0);
      return a.index - b.index;
    });
    entries.forEach(entry => { entry.card.hidden = !matchesCategory(entry.product, selected); });
    shown.forEach(entry => grid.append(entry.card));
  }

  categories.addEventListener('click', event => {
    const button = event.target.closest('[data-category]');
    if (!button) return;
    categories.querySelectorAll('[data-category]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    render();
  });
  sort.addEventListener('change', render);
  render();
})();
