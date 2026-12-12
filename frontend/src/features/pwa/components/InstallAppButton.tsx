import React, { useState } from 'react';
import { Download, Share, PlusSquare, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { usePwaInstall } from '../hooks/usePwaInstall';

export interface InstallAppButtonProps {
  variant?: 'outline' | 'secondary' | 'ghost' | 'primary';
  size?: 'sm' | 'md';
  className?: string;
}

export const InstallAppButton: React.FC<InstallAppButtonProps> = ({
  variant = 'outline',
  size = 'sm',
  className = '',
}) => {
  const { canInstall, isIosManualInstall, promptInstall } = usePwaInstall();
  const [showIosGuide, setShowIosGuide] = useState(false);

  if (!canInstall) {
    return null;
  }

  const handleInstallClick = async () => {
    const result = await promptInstall();
    if (result === 'ios-manual' || isIosManualInstall) {
      setShowIosGuide(true);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        onClick={handleInstallClick}
        leftIcon={<Download className="h-3.5 w-3.5" />}
        className={className}
      >
        Install CampusFind
      </Button>

      <Modal
        isOpen={showIosGuide}
        onClose={() => setShowIosGuide(false)}
        size="sm"
        title={
          <div className="flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-[var(--accent-orange)]" />
            <span>Install CampusFind on iPhone / iPad</span>
          </div>
        }
        description="Safari does not show an automatic install banner. Follow these three quick steps to add CampusFind to your home screen."
      >
        <div className="space-y-3 text-sm text-[var(--text-primary)]">
          <div className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 p-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent-orange)] text-xs font-bold text-[#0A0D09]">
              1
            </span>
            <div className="text-xs leading-relaxed">
              Tap the <strong className="inline-flex items-center gap-1"><Share className="h-3.5 w-3.5 text-[var(--accent-text)]" /> Share</strong> button in Safari&apos;s toolbar.
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 p-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent-orange)] text-xs font-bold text-[#0A0D09]">
              2
            </span>
            <div className="text-xs leading-relaxed">
              Scroll down and choose <strong className="inline-flex items-center gap-1"><PlusSquare className="h-3.5 w-3.5 text-[var(--accent-text)]" /> Add to Home Screen</strong>.
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 p-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent-orange)] text-xs font-bold text-[#0A0D09]">
              3
            </span>
            <div className="text-xs leading-relaxed">
              Tap <strong>Add</strong> in the top-right corner to launch CampusFind as an app.
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="button" variant="primary" size="sm" onClick={() => setShowIosGuide(false)}>
              Got it
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};
