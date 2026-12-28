import { useAppStore } from '@/store/useAppStore';

interface HeaderProps {
  connectionStatus: string;
}

export function Header({ connectionStatus }: HeaderProps) {
  const { setMode } = useAppStore((state) => ({ setMode: state.setMode }));

  const badgeClass = `connection-badge connection-${connectionStatus.toLowerCase()}`;

  return (
    <header className="header">
      <div className="header-left">
        <h1>Akai DD8 Plus + DL1500</h1>
        <span className="subtitle">GUI Simulator — Modo Simulador</span>
      </div>
      <div className="header-center">
        <div className="timecode-display">00:00:00:00</div>
      </div>
      <div className="header-right">
        <span className={badgeClass}>{connectionStatus}</span>
        <button
          className="btn-akai"
          onClick={() => setMode('SIMULATOR')}
          disabled={connectionStatus === 'SIMULATOR'}
        >
          Simulador
        </button>
        <button
          className="btn-akai"
          onClick={() => setMode('DISCONNECTED')}
          disabled={connectionStatus === 'DISCONNECTED'}
        >
          Offline
        </button>
      </div>
    </header>
  );
}
