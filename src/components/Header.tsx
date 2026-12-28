import { useAppStore } from '@/store/useAppStore';
import { Badge } from '@/components/ui';
import { Button } from '@/components/ui';

interface HeaderProps {
  connectionStatus: string;
}

export function Header({ connectionStatus }: HeaderProps) {
  const { setMode } = useAppStore((state) => ({ setMode: state.setMode }));

  return (
    <header className="header">
      <div className="header-left">
        <h1>Akai DD8 Plus + DL1500</h1>
        <span className="subtitle">GUI Simulator — Modo Simulador</span>
      </div>
      <div className="header-center">
        <div className="timecode-display" aria-label="Timecode actual">
          00:00:00:00
        </div>
      </div>
      <div className="header-right">
        <Badge
          mode={
            connectionStatus as 'SIMULATOR' | 'DISCONNECTED' | 'CONNECTED' | 'ERROR' | 'UNSUPPORTED'
          }
        />
        <Button
          size="sm"
          onClick={() => setMode('SIMULATOR')}
          disabled={connectionStatus === 'SIMULATOR'}
          aria-label="Activar modo simulador"
        >
          Simulador
        </Button>
        <Button
          size="sm"
          onClick={() => setMode('DISCONNECTED')}
          disabled={connectionStatus === 'DISCONNECTED'}
          aria-label="Activar modo offline"
        >
          Offline
        </Button>
      </div>
    </header>
  );
}
