import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
    );
  });
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [installTip, setInstallTip] = useState<string | null>(null);
  const [offlineCacheStatus, setOfflineCacheStatus] = useState<'idle' | 'caching' | 'ready'>('idle');
  const [cachedCount, setCachedCount] = useState<number>(0);

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setInstallTip(null);
    };
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const triggerInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    setInstallTip(
      'To install on Mac or iPhone: use Chrome’s Install icon in the address bar, or Safari → File → Add to Dock / Share → Add to Home Screen.',
    );
  };

  const cacheUrlsForOffline = async (urls: string[]) => {
    setOfflineCacheStatus('caching');
    try {
      if ('caches' in window) {
        const cache = await caches.open('study-forge-geog104-v1');
        let done = 0;
        for (const url of urls) {
          if (url.startsWith('blob:')) {
            done += 1;
            continue;
          }
          const existing = await cache.match(url);
          if (!existing) {
            const resp = await fetch(url);
            if (resp.ok) await cache.put(url, resp);
          }
          done += 1;
          setCachedCount(done);
        }
        setOfflineCacheStatus('ready');
      } else {
        setOfflineCacheStatus('idle');
      }
    } catch {
      setOfflineCacheStatus('idle');
    }
  };

  return {
    canDirectInstall: Boolean(deferredPrompt),
    isInstalled,
    isOnline,
    installTip,
    dismissInstallTip: () => setInstallTip(null),
    triggerInstall,
    offlineCacheStatus,
    cachedCount,
    cacheUrlsForOffline,
  };
}
