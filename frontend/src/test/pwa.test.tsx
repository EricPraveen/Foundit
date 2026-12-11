import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PwaStatusOverlay } from '@/features/pwa/components/PwaStatusOverlay';
import { InstallAppButton } from '@/features/pwa/components/InstallAppButton';
import { clearUserRuntimeCaches } from '@/features/pwa/utils/clearClientCaches';

const mockUpdateServiceWorker = vi.fn();
let mockNeedRefresh = false;
const mockSetNeedRefresh = vi.fn();

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({
    needRefresh: [mockNeedRefresh, mockSetNeedRefresh],
    offlineReady: [false, vi.fn()],
    updateServiceWorker: mockUpdateServiceWorker,
  }),
}));

describe('CampusFind PWA Support', () => {
  const originalUserAgent = navigator.userAgent;
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    vi.clearAllMocks();
    mockNeedRefresh = false;
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      writable: true,
      value: true,
    });
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  afterEach(() => {
    Object.defineProperty(navigator, 'userAgent', {
      configurable: true,
      value: originalUserAgent,
    });
    window.matchMedia = originalMatchMedia;
  });

  it('shows offline banner when browser goes offline and clears when back online', () => {
    render(<PwaStatusOverlay />);
    expect(screen.queryByText(/An internet connection is required/i)).not.toBeInTheDocument();

    act(() => {
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
      window.dispatchEvent(new Event('offline'));
    });

    expect(screen.getByText(/An internet connection is required/i)).toBeInTheDocument();

    act(() => {
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
      window.dispatchEvent(new Event('online'));
    });

    expect(screen.queryByText(/An internet connection is required/i)).not.toBeInTheDocument();
  });

  it('displays service worker update prompt and triggers refresh when new version is available', async () => {
    const user = userEvent.setup();
    mockNeedRefresh = true;

    render(<PwaStatusOverlay />);

    expect(screen.getByText(/New version available/i)).toBeInTheDocument();
    const refreshBtn = screen.getByRole('button', { name: /Refresh Now/i });
    await user.click(refreshBtn);

    expect(mockUpdateServiceWorker).toHaveBeenCalledWith(true);
  });

  it('hides InstallAppButton when already running in standalone display mode', () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(display-mode: standalone)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    const { container } = render(<InstallAppButton />);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows InstallAppButton on beforeinstallprompt and invokes native browser prompt', async () => {
    render(<InstallAppButton />);
    expect(screen.queryByRole('button', { name: /Install CampusFind/i })).not.toBeInTheDocument();

    const promptMock = vi.fn().mockResolvedValue(undefined);
    const beforeInstallEvent = new Event('beforeinstallprompt') as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
    };
    beforeInstallEvent.prompt = promptMock;
    beforeInstallEvent.userChoice = Promise.resolve({ outcome: 'accepted', platform: 'web' });

    act(() => {
      window.dispatchEvent(beforeInstallEvent);
    });

    const installBtn = await screen.findByRole('button', { name: /Install CampusFind/i });
    fireEvent.click(installBtn);

    await waitFor(() => {
      expect(promptMock).toHaveBeenCalledTimes(1);
    });
  });

  it('shows iOS Add to Home Screen instructions modal on Safari iOS', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'userAgent', {
      configurable: true,
      value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    });

    render(<InstallAppButton />);

    const installBtn = screen.getByRole('button', { name: /Install CampusFind/i });
    await user.click(installBtn);

    expect(screen.getByText(/Install CampusFind on iPhone \/ iPad/i)).toBeInTheDocument();
    expect(screen.getByText(/Add to Home Screen/i)).toBeInTheDocument();
  });

  it('clears dynamic runtime caches on logout while preserving static precache & fonts', async () => {
    const keysMock = vi.fn().mockResolvedValue([
      'workbox-precache-v2-http://localhost/',
      'campusfind-google-fonts-css',
      'user-temp-runtime-cache',
    ]);
    const deleteMock = vi.fn().mockResolvedValue(true);

    Object.defineProperty(window, 'caches', {
      configurable: true,
      value: { keys: keysMock, delete: deleteMock },
    });

    await clearUserRuntimeCaches();

    expect(deleteMock).toHaveBeenCalledTimes(1);
    expect(deleteMock).toHaveBeenCalledWith('user-temp-runtime-cache');
    expect(deleteMock).not.toHaveBeenCalledWith('workbox-precache-v2-http://localhost/');
  });
});
