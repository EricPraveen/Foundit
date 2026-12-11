import React from 'react';
import { RefreshCw, WifiOff, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { Button } from '@/components/ui/Button';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const PwaStatusOverlay: React.FC = () => {
  const isOnline = useOnlineStatus();
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  return (
    <>
      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="sticky top-0 z-50 border-b border-amber-300/80 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/90 px-3 sm:px-6 py-2.5 text-xs text-amber-950 dark:text-amber-100 backdrop-blur-md"
        >
          <div className="mx-auto max-w-editorial flex items-center justify-center gap-2 text-center">
            <WifiOff className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
            <span>
              <strong>Offline:</strong> An internet connection is required to view live records, submit reports, verify handovers, or manage claims.
            </span>
          </div>
        </div>
      )}

      {needRefresh && (
        <div
          role="dialog"
          aria-label="Application update available"
          className="fixed bottom-4 inset-x-3 sm:inset-x-auto sm:right-5 sm:max-w-sm z-50 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 shadow-2xl"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-orange)]/15 text-[var(--accent-orange)]">
              <RefreshCw className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                New version available
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                A newer build of CampusFind is ready. Refresh to apply the latest security and UI updates.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  onClick={() => void updateServiceWorker(true)}
                  leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                >
                  Refresh Now
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setNeedRefresh(false)}
                >
                  Later
                </Button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setNeedRefresh(false)}
              aria-label="Dismiss update notification"
              className="rounded-full p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
