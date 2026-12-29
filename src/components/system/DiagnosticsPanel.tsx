import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import type { DiagnosticLevel } from '@/types';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';

const LEVEL_LABELS: Record<DiagnosticLevel, string> = {
  INFO: 'INFO',
  WARN: 'AVISO',
  ERROR: 'ERROR',
};

export function DiagnosticsPanel() {
  const {
    diagnostics,
    diagnosticsSnapshot,
    addDiagnostic,
    clearDiagnostics,
    undoClearDiagnostics,
  } = useAppStore((state) => ({
    diagnostics: state.diagnostics,
    diagnosticsSnapshot: state.diagnosticsSnapshot,
    addDiagnostic: state.addDiagnostic,
    clearDiagnostics: state.clearDiagnostics,
    undoClearDiagnostics: state.undoClearDiagnostics,
  }));

  const [confirmClear, setConfirmClear] = useState(false);
  const entries = [...diagnostics].reverse();

  const handleSimulate = (level: DiagnosticLevel) => {
    addDiagnostic(level, 'SIMULATED', `Evento ${LEVEL_LABELS[level].toLowerCase()} simulado`);
  };

  const handleClear = () => {
    clearDiagnostics();
    setConfirmClear(false);
  };

  return (
    <Panel className="panel diagnostics">
      <div className="label">Diagnóstico y mensajes simulados</div>

      <div className="diagnostic-list">
        {entries.map((event) => (
          <div className="diagnostic-entry" key={event.id}>
            <time className="diagnostic-time" dateTime={event.timestamp}>
              {event.timestamp.slice(11, 19)}
            </time>
            <span className={`diagnostic-level ${event.level.toLowerCase()}`}>
              {LEVEL_LABELS[event.level]}
            </span>
            <span className="diagnostic-message">
              {event.message}
              {event.simulated && <span className="diagnostic-sim"> SIMULADO</span>}
            </span>
          </div>
        ))}
        {entries.length === 0 && <div className="empty-state">Sin eventos de diagnóstico</div>}
      </div>

      <div className="button-row">
        <Button size="sm" onClick={() => handleSimulate('INFO')}>
          SIMULAR INFO
        </Button>
        <Button size="sm" onClick={() => handleSimulate('WARN')}>
          SIMULAR AVISO
        </Button>
        <Button size="sm" variant="danger" onClick={() => handleSimulate('ERROR')}>
          SIMULAR ERROR
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setConfirmClear(true)}>
          VACIAR LOG
        </Button>
        <Button
          size="sm"
          onClick={undoClearDiagnostics}
          disabled={diagnosticsSnapshot === null}
          aria-label="Deshacer vaciado del log"
        >
          DESHACER VACIADO
        </Button>
      </div>

      <Dialog
        open={confirmClear}
        title="Vaciar log de diagnóstico"
        onClose={() => setConfirmClear(false)}
        onConfirm={handleClear}
        confirmLabel="Vaciar"
        danger
      >
        <div className="dialog-body">
          Se eliminarán todos los eventos del log. Puedes deshacer la acción una vez.
        </div>
      </Dialog>
    </Panel>
  );
}
