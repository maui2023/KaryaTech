export type PwaInstallStatus =
  | 'prompt-ready'
  | 'ios-manual'
  | 'manual-guide'
  | 'installed';

export interface PwaInstallState {
  status: PwaInstallStatus;
  canPrompt: boolean;
  isInstalled: boolean;
  isIos: boolean;
  isSecureOrigin: boolean;
  bannerDismissed: boolean;
}

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt: () => Promise<void>;
}

const BANNER_DISMISSED_KEY = 'karyatech-pwa-banner-dismissed-v1';

/**
 * Manages Progressive Web App (PWA) direct install flow across
 * Chromium (beforeinstallprompt), iOS Safari (Add to Home Screen), and installed standalone mode.
 */
export class PwaInstallService {
  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private isInstalled = false;
  private readonly isIos: boolean;
  private readonly isSecureOrigin: boolean;
  private readonly listeners = new Set<(state: PwaInstallState) => void>();

  constructor() {
    const ua = navigator.userAgent || '';
    const isIpadDesktopMode =
      navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    this.isIos = /iphone|ipad|ipod/i.test(ua) || isIpadDesktopMode;
    this.isSecureOrigin =
      window.isSecureContext ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';
    this.isInstalled = this.checkStandaloneMode();
  }

  public init(): void {
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.deferredPrompt = event as BeforeInstallPromptEvent;
      this.emit();
    });

    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      this.isInstalled = true;
      this.emit();
    });

    try {
      const displayQuery = window.matchMedia('(display-mode: standalone)');
      const onChange = (e: MediaQueryListEvent): void => {
        if (e.matches) {
          this.isInstalled = true;
          this.deferredPrompt = null;
          this.emit();
        }
      };
      if (typeof displayQuery.addEventListener === 'function') {
        displayQuery.addEventListener('change', onChange);
      }
    } catch {
      // Ignore matchMedia errors in older WebViews
    }

    this.emit();
  }

  public getState(): PwaInstallState {
    let status: PwaInstallStatus;
    if (this.isInstalled) {
      status = 'installed';
    } else if (this.deferredPrompt) {
      status = 'prompt-ready';
    } else if (this.isIos) {
      status = 'ios-manual';
    } else {
      status = 'manual-guide';
    }

    return {
      status,
      canPrompt: this.deferredPrompt !== null,
      isInstalled: this.isInstalled,
      isIos: this.isIos,
      isSecureOrigin: this.isSecureOrigin,
      bannerDismissed: this.isBannerDismissed(),
    };
  }

  public subscribe(listener: (state: PwaInstallState) => void): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Trigger native OS/browser install prompt when available.
   * Returns 'accepted' | 'dismissed' | 'unavailable'.
   */
  public async triggerInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
    if (!this.deferredPrompt) {
      return 'unavailable';
    }

    const promptEvent = this.deferredPrompt;
    this.deferredPrompt = null;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === 'accepted') {
        this.isInstalled = true;
      }
      this.emit();
      return choice.outcome;
    } catch {
      this.emit();
      return 'unavailable';
    }
  }

  public isBannerDismissed(): boolean {
    try {
      return localStorage.getItem(BANNER_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  }

  public dismissBanner(): void {
    try {
      localStorage.setItem(BANNER_DISMISSED_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    this.emit();
  }

  private checkStandaloneMode(): boolean {
    try {
      const standaloneMedia = window.matchMedia('(display-mode: standalone)').matches;
      const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
      return standaloneMedia || iosStandalone;
    } catch {
      return false;
    }
  }

  private emit(): void {
    const state = this.getState();
    this.listeners.forEach((fn) => fn(state));
  }
}
