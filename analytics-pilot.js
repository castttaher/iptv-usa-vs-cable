(() => {
  'use strict';
  const site = 'iptv-usa-vs-cable.vercel.app';
  const token = 'fc7db499ee5442f69155b046d54cbf0b';
  const key = 'iptv-analytics-choice-v1';
  const cta = document.querySelector('footer .w');
  if (!cta) return;

  const section = document.createElement('section');
  section.setAttribute('aria-label', 'Analytics choices');
  const title = document.createElement('h2');
  title.textContent = 'Optional website analytics';
  title.style.fontSize = '1rem';
  const text = document.createElement('p');
  text.textContent = 'Can we use Cloudflare to count visits and page views? You can use the site either way and change your choice here at any time.';
  const policy = document.createElement('a');
  policy.href = '/privacy';
  policy.textContent = 'Privacy policy';
  policy.style.color = '#fff';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.textContent = 'Analytics is off unless you allow it.';
  const allow = document.createElement('button');
  const deny = document.createElement('button');
  for (const button of [allow, deny]) {
    button.type = 'button';
    button.style.cssText = 'margin:0 .5rem .5rem 0;padding:.6rem .9rem;min-height:44px;font:inherit;color:#171717;background:#fff;border:1px solid #555;border-radius:4px;cursor:pointer';
  }
  allow.textContent = 'Allow analytics';
  deny.textContent = 'Keep analytics off';
  section.append(title, text, policy, status, allow, deny);
  cta.appendChild(section);

  let pref = null;
  let started = false;
  try { pref = JSON.parse(localStorage.getItem(key)); } catch (_) { /* Off by default. */ }
  if (!pref || pref.expires <= Date.now()) pref = null;
  function remember(allowed) {
    pref = { allowed, expires: Date.now() + 30 * 86400000 };
    try { localStorage.setItem(key, JSON.stringify(pref)); }
    catch (_) { /* The current page can use the choice; subsequent pages default off. */ }
  }
  function refreshUI() {
    status.textContent = pref?.allowed ? 'Analytics allowed.' : 'Analytics is off unless you allow it.';
    deny.textContent = pref?.allowed ? 'Turn analytics off' : 'Keep analytics off';
    allow.disabled = !!pref?.allowed;
  }
  function start() {
    if (started || !pref?.allowed || location.protocol !== 'https:' || location.hostname !== site || location.search || location.hash || !/^[a-f0-9]{32}$/i.test(token)) return;
    started = true;
    const beacon = document.createElement('script');
    beacon.defer = true;
    beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    beacon.setAttribute('data-cf-beacon', JSON.stringify({ token }));
    document.head.appendChild(beacon);
  }
  allow.addEventListener('click', () => { remember(true); refreshUI(); start(); });
  deny.addEventListener('click', () => { remember(false); if (started) location.reload(); else refreshUI(); });
  addEventListener('storage', event => {
    if (event.key !== key) return;
    const wasStarted = started;
    try { pref = JSON.parse(event.newValue); } catch (_) { pref = null; }
    if (!pref || pref.expires <= Date.now()) pref = null;
    refreshUI();
    if (wasStarted && !pref?.allowed) location.reload();
  });
  refreshUI();
  start();
})();
