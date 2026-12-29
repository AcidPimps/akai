import { Button } from '@/components/ui/Button';
import { SystemSettingsForm } from './system/SystemSettingsForm';
import { TrackMappingPanel } from './system/TrackMappingPanel';
import { SyncStatusPanel } from './system/SyncStatusPanel';
import { ExternalMachinePanel } from './system/ExternalMachinePanel';
import { DiagnosticsPanel } from './system/DiagnosticsPanel';

interface SystemPanelProps {
  onBack: () => void;
}

export function SystemPanel({ onBack }: SystemPanelProps) {
  return (
    <div className="system-view">
      <div className="system-header">
        <div>
          <div className="label">Sistema</div>
          <h2>Configuración, sincronía y diagnóstico</h2>
          <p className="system-note">
            Modo simulador. Ningún control envía comandos al hardware. Los estados de sincronía son
            visuales y no representan una conexión real.
          </p>
        </div>
        <Button onClick={onBack}>VOLVER AL GRID</Button>
      </div>

      <div className="system-sections">
        <SystemSettingsForm />
        <TrackMappingPanel />
        <SyncStatusPanel />
        <ExternalMachinePanel />
        <DiagnosticsPanel />
      </div>
    </div>
  );
}
