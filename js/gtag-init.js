/* ROOF EXPRESS® quote site: Google tag setup (loaded before gtag.js, no inline script needed).
   Container G-WJCTTYKQMF also forwards to the linked Google Ads accounts.
   Browsers that send Global Privacy Control (California CPRA opt-out signal) get ad storage, ad user
   data, ad personalization, URL passthrough and enhanced conversions turned off; analytics still works. */
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
(function () {
  var optOut = navigator.globalPrivacyControl === true;
  var ads = optOut ? 'denied' : 'granted';
  gtag('consent', 'default', {
    ad_storage: ads,
    ad_user_data: ads,
    ad_personalization: ads,
    analytics_storage: 'granted'
  });
  gtag('js', new Date());
  gtag('set', {
    url_passthrough: !optOut,
    allow_google_signals: !optOut,
    allow_ad_personalization_signals: !optOut
  });
  gtag('config', 'G-WJCTTYKQMF', {
    content_group: 'lead_generation',
    link_attribution: true,
    conversion_linker: true,
    allow_enhanced_conversions: !optOut,
    cookie_flags: 'SameSite=None;Secure'
  });
  /* ROOF EXPRESS Google Ads account: lead goals are sent from site.js. */
  if (!optOut) gtag('config', 'AW-16459361173', { send_page_view: false, allow_enhanced_conversions: false });
})();
