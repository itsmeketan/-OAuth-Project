import { registerSW } from 'virtual:pwa-register';
import { toast } from 'react-toastify';

// Add this in your app's entry point or setup code
const updateSW = registerSW({
  onNeedRefresh() {
    if (confirm('New content available. Reload?')) {
      updateSW(true);
    }
  },
  onOfflineReady() {
    toast.info('App ready to work offline', {
      position: 'bottom-right',
      autoClose: 3000
    });
  },
  onRegisterError(error) {
    console.error('SW registration error', error);
  }
});