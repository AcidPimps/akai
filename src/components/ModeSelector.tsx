import type { ConnectionMode } from '@/types';

interface ModeSelectorProps {
  currentMode: ConnectionMode;
  onSetMode: (mode: ConnectionMode) => void;
}

export function ModeSelector({ currentMode, onSetMode }: ModeSelectorProps) {
  const modes = [
    { id: 'SIMULATOR', label: 'Simulador' },
    { id: 'DISCONNECTED', label: 'Offline' },
    { id: 'CONNECTED', label: 'Conectado', disabled: true },
    { id: 'ERROR', label: 'Error', disabled: true },
    { id: 'UNSUPPORTED', label: 'No soportado', disabled: true },
  ];

  return (
    <div className="panel mode-selector">
      <div className="label">Modo de conexión</div>
      {modes.map((m) => (
        <button
          key={m.id}
          className={`btn-akai ${m.id === currentMode ? 'active' : ''} ${m.disabled ? 'disabled' : ''}`}
          disabled={m.disabled || m.id === currentMode}
          onClick={() => onSetMode(m.id as ConnectionMode)}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
