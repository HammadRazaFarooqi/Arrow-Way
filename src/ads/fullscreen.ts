export type FullscreenEvent = 'ready' | 'opened' | 'earned' | 'closed' | 'error';
export type AdResult = 'earned' | 'closed' | 'unavailable';

type Ad = {
  load(): void;
  show(): Promise<void>;
  listen(listener: (event: FullscreenEvent) => void): () => void;
};

export function createAdSlot(ad: Ad, changed: () => void) {
  let ready = false;
  let disposed = false;
  let failures = 0;
  let reloadTimer: ReturnType<typeof setTimeout> | undefined;
  let current: { resolve: (result: AdResult) => void; earned: boolean; opening: ReturnType<typeof setTimeout> } | undefined;

  function reload(delay: number) {
    clearTimeout(reloadTimer);
    if (disposed) return;
    reloadTimer = setTimeout(() => {
      try {
        ad.load();
      } catch {
        retry();
      }
    }, delay);
  }

  function retry() {
    failures += 1;
    reload(Math.min(60_000, 3000 * 2 ** Math.min(failures - 1, 5)));
  }

  function settle(result: AdResult) {
    if (!current) return;
    const { resolve, opening } = current;
    current = undefined;
    clearTimeout(opening);
    resolve(result);
  }

  const unlisten = ad.listen((event) => {
    if (disposed) return;
    switch (event) {
      case 'ready':
        ready = true;
        failures = 0;
        changed();
        break;
      case 'opened':
        if (current) clearTimeout(current.opening);
        break;
      case 'earned':
        if (current) {
          clearTimeout(current.opening);
          current.earned = true;
        }
        break;
      case 'closed':
        settle(current?.earned ? 'earned' : 'closed');
        reload(300);
        break;
      case 'error':
        ready = false;
        settle(current?.earned ? 'earned' : 'unavailable');
        changed();
        retry();
        break;
    }
  });
  reload(0);

  return {
    get ready() { return ready; },
    show(): Promise<AdResult> {
      if (!ready || current || disposed) return Promise.resolve('unavailable');
      ready = false;
      changed();
      return new Promise((resolve) => {
        const unavailable = () => {
          if (current?.resolve !== resolve) return;
          settle(current.earned ? 'earned' : 'unavailable');
          retry();
        };
        current = { resolve, earned: false, opening: setTimeout(unavailable, 8000) };
        try {
          void ad.show().catch(unavailable);
        } catch {
          unavailable();
        }
      });
    },
    dispose() {
      disposed = true;
      ready = false;
      clearTimeout(reloadTimer);
      settle(current?.earned ? 'earned' : 'unavailable');
      unlisten();
    },
  };
}
