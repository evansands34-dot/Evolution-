/* Keep the account dropdown above sticky navigation after it is created by storefront scripts. */
(() => {
  'use strict';
  const moveAccountMenu = () => {
    const menu = document.getElementById('profileMenu');
    if (menu && menu.parentElement !== document.body) document.body.append(menu);
  };
  moveAccountMenu();
  new MutationObserver(moveAccountMenu).observe(document.body, { childList:true, subtree:true });
})();
