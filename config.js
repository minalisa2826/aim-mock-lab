'use strict';

window.AIMtoLUVConfig = {
  siteUrl: 'https://minalisa2826.github.io/aim-mock-lab/',
  gtmId: '',
  mode: 'solution',
  consentBanner: false,
  uxIssue: false
};

window.dataLayer = window.dataLayer || [];
const gtmId = window.AIMtoLUVConfig.gtmId.trim();
if (/^GTM-[A-Z0-9]+$/.test(gtmId)) {
  window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(gtmId);
  document.head.append(tag);
}
