import './polyfills';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { provideHttpClient, withFetch } from '@angular/common/http';
console.log('🚀 Starting Angular application bootstrap...');


import { provideAnimations } from '@angular/platform-browser/animations';
import { environment } from './environments/environment';

if (environment.production) {
  // Add passive event listener support
  (function() {
    let supportsPassive = false;
    try {
      const opts = Object.defineProperty({}, 'passive', {
        get: function() {
          supportsPassive = true;
          return false;
        }
      });
      window.addEventListener('testPassive', null as any, opts);
      window.removeEventListener('testPassive', null as any, opts);
    } catch (e) {}

    // Override addEventListener to make touch events passive by default
    const originalAddEventListener = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function(type, listener, options) {
      if (typeof options === 'boolean') {
        options = { capture: options };
      }
      
      if (!options) {
        options = {};
      }
      
      // Make touch events passive by default
      if (supportsPassive && 
          (type === 'touchstart' || type === 'touchmove' || type === 'wheel' || type === 'mousewheel')) {
        options.passive = options.passive !== false;
      }
      
      return originalAddEventListener.call(this, type, listener, options);
    };
  })();
}






bootstrapApplication(App, appConfig)
  .then(() => {
    console.log('✅ Angular application bootstrapped successfully!');
  })
  .catch((err) => {
    console.error('❌ Angular bootstrap failed:', err);
  });
