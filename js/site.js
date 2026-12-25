/* ROOF EXPRESS® quote site: page behaviour + click tracking.
   One file for both pages, so the HTML has no inline scripts or onclick handlers.
   Tracking rules (2026-12-15):
   - every click is sent ONCE, through gtag only (no hand-built Measurement Protocol beacons);
   - no made-up money values: a click is not a lead. Real leads should be imported from Jobber;
   - quote button clicks = "quote_form_open"; call / text / WhatsApp / email clicks = "contact". */
(function () {
  'use strict';
  var g = function () { if (typeof window.gtag === 'function') window.gtag.apply(window, arguments); };
  var PAGE = document.body.getAttribute('data-page') || 'quote';

  /* Web fonts: the stylesheet is preloaded in <head>; switch it on here (non-blocking). */
  document.querySelectorAll('link[data-font-css]').forEach(function (l) { l.rel = 'stylesheet'; });

  /* Mobile menu: open/close, Esc key, focus moves into the panel and back. */
  var menu = document.getElementById('mob');
  var openBtn = document.querySelector('[data-menu-open]');
  function closeMenu() {
    if (!menu || !menu.classList.contains('open')) return;
    menu.classList.remove('open');
    if (openBtn) { openBtn.setAttribute('aria-expanded', 'false'); openBtn.focus(); }
  }
  if (menu && openBtn) {
    openBtn.addEventListener('click', function () {
      menu.classList.add('open');
      openBtn.setAttribute('aria-expanded', 'true');
      var first = menu.querySelector('[data-menu-close]');
      if (first) first.focus();
    });
    menu.addEventListener('click', function (e) {
      if (e.target === menu || e.target.closest('[data-menu-close]')) closeMenu();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* FAQ accordion (one open at a time). */
  var faqBtns = Array.prototype.slice.call(document.querySelectorAll('.faq-q'));
  faqBtns.forEach(function (btn, i) {
    btn.addEventListener('click', function () {
      var item = btn.parentElement;
      var wasOpen = item.classList.contains('open');
      faqBtns.forEach(function (b) { b.parentElement.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); });
      if (!wasOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        g('event', 'select_content', { content_type: 'faq', content_id: 'faq_' + i, item_name: (btn.textContent || '').trim().substring(0, 100), landing_page: PAGE });
      }
    });
  });

  /* Areas we serve: county lists are open on wide screens, collapsed (accordion) on phones. */
  var wide = window.matchMedia ? window.matchMedia('(min-width: 768px)') : null;
  function setCounties() {
    var open = !!(wide && wide.matches);
    document.querySelectorAll('details.county').forEach(function (d) { d.open = open; });
  }
  setCounties();
  if (wide && wide.addEventListener) wide.addEventListener('change', setCounties);

  /* Where on the page was the click? */
  function loc(el) {
    if (el.closest('.bottom-bar')) return 'mobile_bar';
    if (el.closest('.mobile-menu')) return 'mobile_menu';
    if (el.closest('.header')) return 'header';
    if (el.closest('.hero')) return 'hero';
    if (el.closest('.footer')) return 'footer';
    if (el.closest('.cta-band')) return 'cta_band';
    if (el.closest('.contact-card')) return 'contact_card';
    var s = el.closest('section');
    return s && s.id ? 'section_' + s.id : 'body';
  }

  /* Google Ads lead goals, the same two as on roof-ex.com. A second tap within 3 seconds is not counted. */
  var last = {};
  function adsLead(label) {
    var now = Date.now();
    if (navigator.globalPrivacyControl === true || (last[label] && now - last[label] < 3000)) return;
    last[label] = now;
    g('event', 'conversion', { send_to: 'AW-16459361173/' + label, value: 1.0, currency: 'USD', transport_type: 'beacon' });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    var where = loc(a);
    var method = null;
    if (/^tel:/i.test(href)) method = 'phone';
    else if (/^sms:/i.test(href)) method = 'sms';
    else if (/wa\.me\//i.test(href)) method = 'whatsapp';
    else if (/^mailto:/i.test(href)) method = 'email';

    if (method) {
      if (method === 'phone') adsLead('vIF6CPnIq9QdEJXXt6g9');
      g('event', 'contact', { method: method, link_location: where, landing_page: PAGE });
    } else if (/clienthub\.getjobber\.com/i.test(href)) {
      adsLead('T9JJCPzIq9QdEJXXt6g9');
      g('event', 'quote_form_open', { method: 'jobber_request_form', link_location: where, landing_page: PAGE });
    } else if ((a.classList.contains('city-card') || a.classList.contains('city-link'))) {
      g('event', 'select_content', { content_type: 'city_link', content_id: (a.textContent || '').trim().substring(0, 60), landing_page: PAGE });
    }
    /* Other outbound links are already counted by GA4 enhanced measurement ("click"). */
  });
})();
