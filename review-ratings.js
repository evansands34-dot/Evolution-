/* Derive product star ratings and review counts from reviews actually saved in this browser. */
(() => {
  'use strict';

  const parse = (key, fallback = []) => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  };

  function reviewStats(productId) {
    const reviews = parse(`evoReviews_${productId}`);
    const valid = Array.isArray(reviews)
      ? reviews.filter(review => Number.isFinite(Number(review.rating)) && Number(review.rating) >= 1 && Number(review.rating) <= 5)
      : [];
    const count = valid.length;
    const average = count
      ? valid.reduce((total, review) => total + Number(review.rating), 0) / count
      : 0;
    const rounded = Math.round(average);
    return {
      count,
      average,
      stars: '★'.repeat(rounded) + '☆'.repeat(5 - rounded)
    };
  }

  function refreshRatings() {
    document.querySelectorAll('.product-card, .evo-card').forEach(card => {
      const link = card.querySelector('a[href*="product.html?id="]');
      if (!link) return;
      const id = Number(new URL(link.href, location.href).searchParams.get('id'));
      if (!Number.isFinite(id)) return;
      const target = card.querySelector('.rating, .evo-rating');
      if (!target) return;
      const stats = reviewStats(id);
      target.textContent = stats.count
        ? `${stats.stars} ${stats.average.toFixed(1)} (${stats.count} ${stats.count === 1 ? 'review' : 'reviews'})`
        : '☆☆☆☆☆ No reviews yet';
    });

    if (document.body.dataset.page === 'product') {
      const id = Number(new URLSearchParams(location.search).get('id'));
      const target = document.querySelector('.product-detail .rating');
      if (target && Number.isFinite(id)) {
        const stats = reviewStats(id);
        target.textContent = stats.count
          ? `${stats.stars} ${stats.average.toFixed(1)} (${stats.count} ${stats.count === 1 ? 'review' : 'reviews'})`
          : '☆☆☆☆☆ No reviews yet';
      }
    }
  }

  refreshRatings();
  const app = document.getElementById('app');
  if (app) {
    new MutationObserver(refreshRatings).observe(app, { childList: true, subtree: true });
  }
  window.addEventListener('storage', event => {
    if (!event.key || event.key.startsWith('evoReviews_')) refreshRatings();
  });
})();
