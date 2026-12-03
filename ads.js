/**
 * AdMob Bottom Banner Bridge for Capacitor (Android & iOS) + Web Preview Fallback.
 *
 * IMPORTANT BEFORE PUBLISHING TO GOOGLE PLAY / APP STORE:
 * 1. Keep `useTestAds: true` during all local development and emulator testing
 *    (Google AdMob suspends accounts that load live ads on test devices).
 * 2. When ready for store submission, fill in your real AdMob Banner Ad Unit IDs
 *    for Android and iOS below and set `useTestAds: false`.
 */
(() => {
  const AD_CONFIG = {
    // Switched to `false` for Google Play release builds (set back to `true` if testing locally!)
    useTestAds: false,

    // Official Google AdMob test banner unit IDs
    androidTestId: 'ca-app-pub-3940256099942544/6300978111',
    iosTestId: 'ca-app-pub-3940256099942544/2934735716',

    // Replace with your real AdMob Banner Unit IDs from https://admob.google.com/
    androidProdId: 'ca-app-pub-3732757120784556/2016694098',
    iosProdId: 'ca-app-pub-XXXXXXXXXXXXXXXX/ZZZZZZZZZZ',
  };

  class AdManager {
    constructor() {
      this.slotEl = document.getElementById('ad-banner-slot');
      this.initialized = false;
    }

    isNativeCapacitor() {
      return Boolean(
        window.Capacitor &&
          typeof window.Capacitor.isNativePlatform === 'function' &&
          window.Capacitor.isNativePlatform()
      );
    }

    getPlatform() {
      if (window.Capacitor && typeof window.Capacitor.getPlatform === 'function') {
        return window.Capacitor.getPlatform();
      }
      return 'web';
    }

    getAdUnitId(platform) {
      if (platform === 'ios') {
        return AD_CONFIG.useTestAds ? AD_CONFIG.iosTestId : AD_CONFIG.iosProdId;
      }
      return AD_CONFIG.useTestAds ? AD_CONFIG.androidTestId : AD_CONFIG.androidProdId;
    }

    setBannerHeight(px) {
      const safePx = Math.max(50, Math.min(110, Math.round(px)));
      document.documentElement.style.setProperty('--ad-banner-height', `${safePx}px`);
      window.dispatchEvent(new Event('resize'));
    }

    async init() {
      if (this.initialized) return;
      this.initialized = true;

      if (!this.isNativeCapacitor()) {
        // Running in standard browser: keep tasteful web preview placeholder visible
        return;
      }

      const AdMob = window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob;
      if (!AdMob) {
        console.warn('[AdManager] Capacitor AdMob plugin not found.');
        return;
      }

      const platform = this.getPlatform();

      try {
        // 1. iOS 14.5+ App Tracking Transparency (ATT) prompt required by Apple App Store
        if (platform === 'ios' && typeof AdMob.requestTrackingAuthorization === 'function') {
          await AdMob.requestTrackingAuthorization().catch(() => {});
        }

        // 2. Request Google UMP consent if available (GDPR / EU / UK compliance)
        if (typeof AdMob.requestConsentInfo === 'function') {
          try {
            const consentInfo = await AdMob.requestConsentInfo();
            if (consentInfo && consentInfo.isConsentFormAvailable && consentInfo.status === 'REQUIRED') {
              await AdMob.showConsentForm();
            }
          } catch (_) {
            // Non-blocking if UMP isn't configured yet
          }
        }

        // 3. Initialize AdMob SDK
        await AdMob.initialize({
          initializeForTesting: AD_CONFIG.useTestAds,
        });

        // 4. Listen for exact native adaptive banner height so the stage resizes cleanly with zero overlap
        if (typeof AdMob.addListener === 'function') {
          AdMob.addListener('bannerAdSizeChanged', (info) => {
            if (info && typeof info.height === 'number' && info.height > 0) {
              this.setBannerHeight(info.height + 6);
            }
          });
        }

        // 5. Display bottom adaptive banner anchored cleanly at BOTTOM_CENTER
        await AdMob.showBanner({
          adId: this.getAdUnitId(platform),
          adSize: 'ADAPTIVE_BANNER',
          position: 'BOTTOM_CENTER',
          margin: 0,
          isTesting: AD_CONFIG.useTestAds,
        });

        if (this.slotEl) {
          this.slotEl.classList.add('is-native-ad');
        }
      } catch (err) {
        console.warn('[AdManager] AdMob initialization skipped or failed:', err);
      }
    }
  }

  window.JiaobeiAds = new AdManager();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.JiaobeiAds.init());
  } else {
    window.JiaobeiAds.init();
  }
})();
