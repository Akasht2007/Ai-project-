import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { MaterialIcon } from './MaterialIcon';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-16 inset-x-4 max-w-md mx-auto z-40 flex justify-center pointer-events-none"
    >
      <div className="inline-flex items-center gap-2 rounded-full bg-warning-container text-on-warning-container border border-outline-variant px-3.5 py-1.5 text-label-sm shadow-sm pointer-events-auto">
        <MaterialIcon name="cloud_off" className="text-[16px]" />
        <span>Offline mode · Local data active</span>
      </div>
    </div>
  );
}
