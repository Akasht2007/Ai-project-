import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { MaterialIcon } from './MaterialIcon';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-full bg-primary-soft text-on-primary-soft text-label-sm hover:bg-secondary-container transition-colors duration-150 whitespace-nowrap shrink-0"
      >
        <MaterialIcon name="install_mobile" className="text-[16px]" />
        <span>Install app</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-full bg-surface-container-low border border-outline-variant text-on-surface text-label-sm hover:bg-surface-container transition-colors duration-150 whitespace-nowrap shrink-0"
        >
          <MaterialIcon name="ios_share" className="text-[16px] text-primary" />
          <span>Install app</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-surface-container-lowest border border-outline-variant p-6 flex flex-col gap-3">
              <h3 className="text-headline-md text-on-surface">
                Install Spendly
              </h3>
              <p className="text-body-md text-on-surface-variant">
                1. Tap the <strong>Share</strong> button in your Safari toolbar.
                <br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-2 w-full rounded-full bg-primary text-on-primary py-2.5 text-label-lg hover:bg-primary-container transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
