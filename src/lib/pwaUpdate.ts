import { useCallback, useEffect, useRef, useState } from 'react';

const AUTO_UPDATE_KEY = 'vung_auto_update_v1';
const RELOAD_GUARD_KEY = 'vung_sw_reloaded_for';

export const APP_VERSION =
  typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '2.0.0-dev';

export const APP_VERSION_SHORT = APP_VERSION.split('-')[0] || '2.0.0';

export type PwaUpdateStatus = 'idle' | 'available' | 'updating';

export type CheckUpdateResult = 'up_to_date' | 'available' | 'dev_mode' | 'offline';

function readAutoUpdatePref(): boolean {
  try {
    const raw = window.localStorage.getItem(AUTO_UPDATE_KEY);
    if (raw === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

export function usePwaUpdater() {
  const [autoUpdate, setAutoUpdateState] = useState<boolean>(() => readAutoUpdatePref());
  const [status, setStatus] = useState<PwaUpdateStatus>('idle');
  const waitingWorkerRef = useRef<ServiceWorker | null>(null);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const autoUpdateRef = useRef<boolean>(autoUpdate);
  const reloadingRef = useRef<boolean>(false);

  const setAutoUpdate = useCallback((enabled: boolean) => {
    autoUpdateRef.current = enabled;
    setAutoUpdateState(enabled);
    try {
      window.localStorage.setItem(AUTO_UPDATE_KEY, enabled ? 'true' : 'false');
    } catch {
      // Ignore storage error
    }
  }, []);

  const applyUpdate = useCallback(() => {
    const worker = waitingWorkerRef.current || registrationRef.current?.waiting;
    if (!worker) return;
    setStatus('updating');
    worker.postMessage({ type: 'SKIP_WAITING' });
  }, []);

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

    let cancelled = false;

    const triggerUpdateForWorker = (worker: ServiceWorker) => {
      waitingWorkerRef.current = worker;
      if (autoUpdateRef.current) {
        const guardKey = worker.scriptURL || APP_VERSION;
        const alreadyReloaded = window.sessionStorage.getItem(RELOAD_GUARD_KEY) === guardKey;
        if (!alreadyReloaded) {
          setStatus('updating');
          window.setTimeout(() => {
            if (!cancelled) {
              worker.postMessage({ type: 'SKIP_WAITING' });
            }
          }, 900);
          return;
        }
      }
      setStatus('available');
    };

    const handleControllerChange = () => {
      if (reloadingRef.current) return;
      reloadingRef.current = true;
      const key = waitingWorkerRef.current?.scriptURL || APP_VERSION;
      try {
        window.sessionStorage.setItem(RELOAD_GUARD_KEY, key);
      } catch {
        // Ignore sessionStorage error
      }
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);

    navigator.serviceWorker
      .register('./sw.js', { updateViaCache: 'none' })
      .then((reg) => {
        if (cancelled) return;
        registrationRef.current = reg;

        if (reg.waiting && navigator.serviceWorker.controller) {
          triggerUpdateForWorker(reg.waiting);
        }

        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              triggerUpdateForWorker(installing);
            }
          });
        });

        reg.update().catch(() => undefined);
      })
      .catch(() => undefined);

    const checkNow = () => {
      registrationRef.current?.update().catch(() => undefined);
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') checkNow();
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', checkNow);
    const intervalId = window.setInterval(checkNow, 30 * 60 * 1000);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', checkNow);
      window.clearInterval(intervalId);
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
    };
  }, []);

  const checkForUpdates = useCallback(async (): Promise<CheckUpdateResult> => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) {
      return 'dev_mode';
    }
    try {
      await registrationRef.current?.update();
      const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return 'up_to_date';
      const data = (await res.json()) as { version?: string };
      if (data.version && data.version !== APP_VERSION) {
        if (registrationRef.current?.waiting) {
          waitingWorkerRef.current = registrationRef.current.waiting;
        }
        setStatus('available');
        return 'available';
      }
      if (registrationRef.current?.waiting) {
        waitingWorkerRef.current = registrationRef.current.waiting;
        setStatus('available');
        return 'available';
      }
      return 'up_to_date';
    } catch {
      return 'offline';
    }
  }, []);

  return {
    version: APP_VERSION,
    versionShort: APP_VERSION_SHORT,
    autoUpdate,
    setAutoUpdate,
    status,
    applyUpdate,
    checkForUpdates,
  };
}
