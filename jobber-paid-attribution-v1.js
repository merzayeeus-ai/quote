// Credit only tagged Google Ads sessions on the ROOF EXPRESS Jobber form.
// No lead event on navigation. Jobber requests and quote status are the outcomes.
(function () {
  'use strict';
  const form = 'https://clienthub.getjobber.com/hubs/fadfd1d3-6aef-4c07-a4c9-58294a0539f2/public/requests/447045/new';
  const key = 'roofex_paid_google_v1', now = Date.now();
  const q = new URLSearchParams(location.search);
  const google = /^(google|google ads)$/i.test(q.get('utm_source') || '');
  const paid = /^(cpc|ppc|paidsearch|paid_search)$/i.test(q.get('utm_medium') || '');
  const click = ['gclid','wbraid','gbraid'].some(k => /^[\w.-]{10,255}$/.test(q.get(k) || ''));
  const external = document.referrer && new URL(document.referrer).origin !== location.origin;
  let tags;
  if ((google && paid) || (click && (!q.has('utm_source') || google) && (!q.has('utm_medium') || paid))) {
    tags = { at: now };
    for (const k of ['utm_campaign','utm_content','utm_id','adgroupid']) {
      const v = q.get(k);
      if (/^\d{1,22}$/.test(v || '')) tags[k] = v;
    }
    const term = q.get('utm_term');
    if (/^[a-zA-Z][a-zA-Z -]{1,74}$/.test(term || '')) tags.utm_term = term;
    try { sessionStorage.setItem(key, JSON.stringify(tags)); } catch (_) {}
  } else if (external || ['utm_source','utm_medium','utm_campaign','msclkid','fbclid'].some(k => q.has(k))) {
    try { sessionStorage.removeItem(key); } catch (_) {}
  } else {
    try { tags = JSON.parse(sessionStorage.getItem(key)); } catch (_) {}
  }
  if (!tags || !Number.isFinite(tags.at) || now < tags.at || now - tags.at >= 1800000) return;
  const changed = new Map();
  function decorate(a) {
    if (!a || !a.href || !a.href.startsWith(form)) return;
    const u = new URL(a.href);
    if (u.origin + u.pathname !== form || u.searchParams.has('utm_source') ||
        !['website','',null].includes(u.searchParams.get('source'))) return;
    const original = a.getAttribute('href');
    u.searchParams.set('source','Google Ads');
    u.searchParams.set('utm_source','Google Ads');
    u.searchParams.set('utm_medium','cpc');
    for (const k of ['utm_campaign','utm_content','utm_id','utm_term','adgroupid']) {
      if (tags[k] && !u.searchParams.has(k)) u.searchParams.set(k,tags[k]);
    }
    changed.set(a, [original,u.href]);
    a.href = u.href;
  }
  function scan(el) {
    if (el.nodeType !== 1) return;
    if (el.matches('a[href]')) decorate(el);
    el.querySelectorAll('a[href^="'+form+'"]').forEach(decorate);
  }
  const observer = new MutationObserver(records => {
    for (const r of records) {
      if (r.type === 'attributes') decorate(r.target);
      else r.addedNodes.forEach(scan);
    }
    changed.forEach((_,a) => { if (!a.isConnected) changed.delete(a); });
  });
  scan(document.documentElement);
  observer.observe(document.documentElement,{subtree:true, childList:true, attributes:true, attributeFilter:['href']});
  function expire() {
    if (Date.now() - tags.at < 1800000) return;
    observer.disconnect();
    changed.forEach(([old,url],a) => { if (a.href === url) a.setAttribute('href',old); });
    changed.clear();
  }
  setTimeout(expire, 1800001 - (now-tags.at));
  window.addEventListener('pageshow', expire);
})();
