/* Sticky storefront navigation; the account dropdown is moved to body so it can overlay the nav. */
(() => {
  'use strict';

  function initializeNavigation() {
    const header = document.querySelector('.topbar');
    const sidebar = document.querySelector('.sidebar');
    if (!header || !sidebar) return;

    let nav = document.querySelector('.top-nav');
    if (!nav) {
      nav = document.createElement('nav');
      nav.className = 'top-nav';
      nav.setAttribute('aria-label', 'Store navigation');
      const label = sidebar.querySelector('.side-title');
      if (label) { label.classList.add('top-nav-label'); nav.append(label); }
      sidebar.querySelectorAll('.side-link').forEach(link => nav.append(link));
      const aiTitle = [...sidebar.querySelectorAll('.side-title')].find(item => item.textContent.toLowerCase().includes('smarter'));
      const aiTeaser = sidebar.querySelector('.ai-teaser');
      if (aiTitle) aiTitle.remove();
      if (aiTeaser) { aiTeaser.classList.add('top-nav-ai'); nav.append(aiTeaser); }
      header.insertAdjacentElement('afterend', nav);
    }

    sidebar.hidden = true;
    sidebar.setAttribute('aria-hidden', 'true');
    document.querySelector('.layout')?.classList.add('layout-nav-moved');

    if (!document.querySelector('#forced-top-navigation')) {
      const style = document.createElement('style');
      style.id = 'forced-top-navigation';
      style.textContent = `
        .top-nav { position:sticky !important; top:0 !important; z-index:1000 !important; display:flex !important; flex-direction:row !important; align-items:center !important; gap:.55rem; width:100% !important; min-height:58px; margin:0 !important; padding:.65rem clamp(1rem,3vw,2.5rem); overflow-x:auto; background:#171719 !important; border-bottom:1px solid rgba(255,255,255,.1); }
        .top-nav .side-link { display:inline-flex !important; flex:0 0 auto; align-items:center; margin:0 !important; padding:.62rem .82rem; border-radius:999px; white-space:nowrap; }
        .top-nav-ai { flex:0 0 auto; margin-left:auto !important; }
        .top-nav-ai strong,.top-nav-ai p { display:none !important; }
        .sidebar[hidden] { display:none !important; }
        .layout.layout-nav-moved,.layout.layout-nav-moved > .main { display:block !important; width:100% !important; max-width:none !important; }
        body[data-page="cart"] .topbar { position:sticky !important; top:0 !important; z-index:1001 !important; }
        body[data-page="cart"] .top-nav { top:var(--cart-header-height,76px) !important; z-index:1000 !important; }
        #profileMenu.profile-menu.open { position:fixed !important; z-index:2147483000 !important; left:auto !important; right:auto !important; top:var(--account-menu-top,90px) !important; max-height:calc(100dvh - var(--account-menu-top,90px) - 12px) !important; overflow-y:auto !important; }
        @media(max-width:700px) { .top-nav { padding-inline:.75rem; } .top-nav-label { display:none; } .top-nav-ai { margin-left:.25rem !important; } }
      `;
      document.head.append(style);
    }

    if (document.body.dataset.page === 'cart') {
      const updateHeaderHeight = () => document.documentElement.style.setProperty('--cart-header-height', `${header.getBoundingClientRect().height}px`);
      updateHeaderHeight();
      if ('ResizeObserver' in window) new ResizeObserver(updateHeaderHeight).observe(header);
      else window.addEventListener('resize', updateHeaderHeight, { passive:true });
    }

    const moveMenuToBody = () => {
      const menu = document.getElementById('profileMenu');
      if (menu && menu.parentElement !== document.body) document.body.append(menu);
    };
    moveMenuToBody();
    new MutationObserver(moveMenuToBody).observe(document.body, { childList:true, subtree:true });

    const placeAccountMenu = () => {
      const menu = document.getElementById('profileMenu');
      const button = document.getElementById('profileButton');
      if (!menu?.classList.contains('open') || !button) return;
      const headerBottom = header.getBoundingClientRect().bottom;
      const buttonRect = button.getBoundingClientRect();
      const desiredTop = Math.max(headerBottom, buttonRect.bottom) + 8;
      const availableTop = Math.max(8, window.innerHeight - menu.offsetHeight - 8);
      const top = Math.min(desiredTop, availableTop);
      document.documentElement.style.setProperty('--account-menu-top', `${top}px`);
      menu.style.setProperty('top', `${top}px`, 'important');
      menu.style.setProperty('right', `${Math.max(8, window.innerWidth - buttonRect.right)}px`, 'important');
    };
    window.addEventListener('click', event => {
      if (event.target instanceof Element && event.target.closest('#profileButton')) requestAnimationFrame(placeAccountMenu);
    }, true);
    window.addEventListener('resize', placeAccountMenu, { passive:true });
    window.addEventListener('scroll', placeAccountMenu, { passive:true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initializeNavigation, { once:true });
  else initializeNavigation();
})();
