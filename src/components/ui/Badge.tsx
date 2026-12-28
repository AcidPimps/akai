import type { ConnectionMode } from '@/types';

const modeLabel: Record<ConnectionMode, string> = {
  SIMULATOR: 'SIMULATOR',
  DISCONNECTED: 'DISCONNECTED',
  CONNECTED: 'CONNECTED',
  ERROR: 'ERROR',
  UNSUPPORTED: 'UNSUPPORTED',
};

interface BadgeProps {
  mode: ConnectionMode;
}

export function Badge({ mode }: BadgeProps) {
  return (
    <span
      className={`connection-badge connection-${mode.toLowerCase()}`}
      role="status"
      aria-live="polite"
    >
      {modeLabel[mode]}
    </span>
  );
}
