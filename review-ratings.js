/*
 * Evolution review ratings
 * - Reviews are stored in localStorage under evoReviews_<productId>
 * - Card and product-page ratings are calculated from submitted reviews
 * - Placeholder ratings in products.js are intentionally ignored
 */
(() => {
  'use strict';

  const getReviews = productId => {
    try {
      const reviews = JSON.parse(localStorage.getItem(`evoReviews_${productId}`));
      return Array.isArray(reviews) ? reviews : [];
    } catch {
      return [];
    }
  };

  const getStats = productId => {
    const reviews = getReviews(productId).filter(review => {
      const rating = Number(review?.rating);
      return Number.isFinite(rating) && rating >= 1 && rating <= 5;
    });

    const count = reviews.length;
    const average = count
      ? reviews.reduce((sum, review) => sum + Number(review.rating), 0) / count
      : 0;

    return {
      count,
      average,
      stars: '★'.repeat(count ? Math.round(average) : 0) + '☆'.repeat(count ? 5 - Math.round(average) : 5)
    };
  };

  const ratingText = (productId, compact = false) => {
    const stats = getStats(productId);
    if (!stats.count) return '☆☆☆☆☆ No reviews yet';
    const countLabel = `${stats.count} ${stats.count === 1 ? 'review' : 'reviews'}`;
    return `${stats.stars}${compact ? '' : ` ${stats.average.toFixed(1)}`} (${countLabel})`;
  };

  const refreshRatings = () => {
    document.querySelectorAll('.product-card, .evo-card').forEach(card => {
      const link = card.querySelector('a[href*="product.html?id="]');
      const target = card.querySelector('.rating, .evo-rating');
      if (!link || !target) return;

      const id = Number(new URL(link.href, location.href).searchParams.get('id'));
      if (Number.isFinite(id)) target.textContent = ratingText(id, true);
    });

    if (document.body.dataset.page === 'product') {
      const id = Number(new URLSearchParams(location.search).get('id'));
      const target = document.querySelector('.product-detail .rating');
      if (target && Number.isFinite(id)) {
        target.textContent = ratingText(id);
        target.setAttribute('aria-label', `${getStats(id).average.toFixed(1)} out of 5 stars, ${getStats(id).count} reviews`);
      }
    }
  };

  const submitReview = event => {
    if (event.target?.id !== 'reviewForm') return;

    event.preventDefault();

    let user = null;
    try {
      user = JSON.parse(localStorage.getItem('evoUser'));
    } catch {}

    if (!user) {
      location.href = 'signin.html';
      return;
    }

    const form = event.target;
    const rating = Number(new FormData(form).get('rating'));
    const comment = String(new FormData(form).get('comment') || '').trim();
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !comment) return;

    const id = Number(new URLSearchParams(location.search).get('id'));
    if (!Number.isFinite(id)) return;

    const key = `evoReviews_${id}`;
    const reviews = getReviews(id);
    reviews.unshift({
      name: String(user.name || 'Customer'),
      rating,
      comment,
      date: new Date().toISOString()
    });

    localStorage.setItem(key, JSON.stringify(reviews));
    form.reset();
    refreshRatings();

    const reviewsSection = document.querySelector('.reviews');
    if (reviewsSection) {
      const heading = reviewsSection.querySelector('h2');
      if (heading) heading.textContent = `Reviews (${reviews.length})`;

      const empty = reviewsSection.querySelector('.muted');
      if (empty) empty.remove();

      const reviewNode = document.createElement('div');
      reviewNode.className = 'review';
      const name = document.createElement('strong');
      name.textContent = String(user.name || 'Customer');
      const stars = document.createElement('span');
      stars.className = 'rating';
      stars.textContent = '★'.repeat(rating) + '☆'.repeat(5 - rating);
      const commentNode = document.createElement('p');
      commentNode.textContent = comment;
      reviewNode.append(name, stars, commentNode);

      const formHeading = reviewsSection.querySelector('h3');
      reviewsSection.insertBefore(reviewNode, formHeading);
    }

    window.dispatchEvent(new StorageEvent('storage', { key }));
  };

  document.addEventListener('submit', submitReview);
  window.addEventListener('storage', event => {
    if (!event.key || event.key.startsWith('evoReviews_')) refreshRatings();
  });

  refreshRatings();
  const app = document.getElementById('app');
  if (app) new MutationObserver(refreshRatings).observe(app, { childList: true, subtree: true });
})();
