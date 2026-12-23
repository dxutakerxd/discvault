// Only the public site may send data. Previews still support testing the choices.
(() => {
  const id = 'G-DBCGHSKD1Q';
  const production = location.origin === 'https://discvault.us';
  const key = 'discvault.analytics';
  const controls = document.getElementById('analytics-settings');
  let choice;
  try { choice = localStorage.getItem(key); } catch { return; }
  const restricted = navigator.globalPrivacyControl || navigator.doNotTrack === '1';
  let active = false;

  function enable() {
    if (!production || active || restricted) return;
    active = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', id, {
      page_location: location.origin + location.pathname,
      allow_google_signals: false, allow_ad_personalization_signals: false
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.append(tag);
    document.addEventListener('click', event => {
      if (!active) return;
      const link = event.target.closest('a');
      if (link?.href === 'https://play.google.com/store/apps/details?id=us.discvault.app') {
        gtag('event', 'google_play_click', {
          placement: link.dataset.placement || (link.closest('header') ? 'header' : 'article'),
          page_path: location.pathname
        });
      }
    });
  }

  function choose(value) {
    try { localStorage.setItem(key, value); } catch { return; }
    if (value === 'yes') enable();
    else {
      active = false;
      window[`ga-disable-${id}`] = true;
      if (production) {
        for (const name of ['_ga', `_ga_${id.slice(2)}`]) {
          document.cookie = `${name}=; Max-Age=0; Path=/; Domain=discvault.us`;
        }
      }
    }
    if (controls) location.reload();
    else {
      choice = value;
      bar.remove();
    }
  }

  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) location.reload();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && localStorage.getItem(key) !== choice) location.reload();
  });
  if (choice === 'yes') enable();
  if (restricted) {
    if (controls) controls.textContent = 'Analytics is off because of your browser privacy settings.';
    return;
  }
  if (!controls && choice) return;
  const bar = controls || document.createElement('aside');
  bar.setAttribute('aria-label', 'Website analytics');
  bar.style.cssText = 'display:flex;justify-content:center;align-items:center;gap:8px 12px;flex-wrap:wrap;background:#182017;color:#f5eedf;border-bottom:1px solid #948568;padding:10px 16px;font:14px/1.5 system-ui;box-sizing:border-box;';
  if (!controls) {
    const slot = document.getElementById('analytics-notice');
    if (slot) slot.append(bar);
    else document.body.prepend(bar);
  }
  const message = document.createElement('span');
  message.style.textAlign = 'center';
  bar.append(message);
  message.append(controls ? `Analytics preference: ${choice === 'yes' ? 'allowed' : 'off'}. ` :
    'Allow Google Analytics cookies to measure visits and Google Play clicks? ');
  if (!controls) {
    const link = document.createElement('a');
    link.href = '/privacy#analytics-settings';
    link.textContent = 'Privacy';
    link.style.cssText = 'color:#e3c284;text-decoration:underline';
    message.append(link);
  }
  const buttons = document.createElement('div');
  buttons.style.cssText = 'display:flex;gap:10px';
  bar.append(buttons);
  for (const [label, value] of [['Decline', 'no'], ['Allow', 'yes']]) {
    const button = document.createElement('button');
    button.textContent = label;
    button.style.cssText = 'padding:7px 16px;background:#e3c284;color:#151b13;border:0;cursor:pointer;font:600 14px/1.5 system-ui';
    button.onclick = () => choose(value);
    buttons.append(button);
  }
})();
