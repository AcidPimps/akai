import { useEffect, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import type { SyncStatus } from '@/types';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';

const CLOCK_SOURCE_LABELS: Record<SyncStatus['clockSource'], string> = {
  INTERNAL_CLOCK: 'Reloj interno',
  WORD_CLOCK: 'Word clock',
  EXTERNAL_TIMECODE: 'Timecode externo',
  DIGITAL_INPUT: 'Entrada digital',
};

const LOCK_LABELS: Record<SyncStatus['lockState'], string> = {
  LOCKED: 'Bloqueado',
  UNLOCKED: 'Desbloqueado',
  NO_LOCK: 'Sin bloqueo',
};

const FLYWHEEL_LABELS: Record<SyncStatus['flywheelState'], string> = {
  STOPPED: 'Detenido',
  SPINNING: 'Girando',
  UNKNOWN: 'Desconocido',
};

const CLOCK_SOURCES: SyncStatus['clockSource'][] = [
  'INTERNAL_CLOCK',
  'WORD_CLOCK',
  'EXTERNAL_TIMECODE',
  'DIGITAL_INPUT',
];

function OffsetField({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const [text, setText] = useState(String(value));

  useEffect(() => {
    setText(String(value));
  }, [value]);

  return (
    <input
      type="number"
      className="input-akai mono"
      aria-label="Desfase en frames"
      value={text}
      onChange={(event) => {
        const raw = event.target.value;
        setText(raw);
        const next = Number(raw);
        if (raw !== '' && Number.isFinite(next)) onChange(next);
      }}
    />
  );
}

export function SyncStatusPanel() {
  const {
    syncStatus,
    setSyncClockSource,
    setWordClockConnected,
    setExternalTimecodeConnected,
    setTimecodeReceiveEnabled,
    setTimecodeTransmitEnabled,
    setSyncLock,
    setSyncOffsetFrames,
    setSyncSignalLoss,
    setFlywheelState,
    resync,
  } = useAppStore((state) => ({
    syncStatus: state.syncStatus,
    setSyncClockSource: state.setSyncClockSource,
    setWordClockConnected: state.setWordClockConnected,
    setExternalTimecodeConnected: state.setExternalTimecodeConnected,
    setTimecodeReceiveEnabled: state.setTimecodeReceiveEnabled,
    setTimecodeTransmitEnabled: state.setTimecodeTransmitEnabled,
    setSyncLock: state.setSyncLock,
    setSyncOffsetFrames: state.setSyncOffsetFrames,
    setSyncSignalLoss: state.setSyncSignalLoss,
    setFlywheelState: state.setFlywheelState,
    resync: state.resync,
  }));

  const hasExternalSource =
    (syncStatus.clockSource === 'WORD_CLOCK' && syncStatus.wordClockConnected) ||
    (syncStatus.clockSource === 'EXTERNAL_TIMECODE' && syncStatus.externalTimecodeConnected);

  return (
    <Panel className="panel sync-status">
      <div className="label">Estado de sincronía y clock</div>
      <p className="notice notice-warning">
        Visual solo. No hay conexión física ni sincronización real.
      </p>

      <div className="status-grid">
        <div className="status-item">
          <span>Fuente</span>
          <strong>{CLOCK_SOURCE_LABELS[syncStatus.clockSource]}</strong>
        </div>
        <div className="status-item">
          <span>Word clock</span>
          <strong>{syncStatus.wordClockConnected ? 'Conectado' : 'Desconectado'}</strong>
        </div>
        <div className="status-item">
          <span>Timecode externo</span>
          <strong>{syncStatus.externalTimecodeConnected ? 'Conectado' : 'Desconectado'}</strong>
        </div>
        <div className="status-item">
          <span>Recepción TC</span>
          <strong>{syncStatus.timecodeReceiveEnabled ? 'Activada' : 'Desactivada'}</strong>
        </div>
        <div className="status-item">
          <span>Transmisión TC</span>
          <strong>{syncStatus.timecodeTransmitEnabled ? 'Activada' : 'Desactivada'}</strong>
        </div>
        <div className="status-item">
          <span>Bloqueo</span>
          <strong>{LOCK_LABELS[syncStatus.lockState]}</strong>
        </div>
        <div className="status-item">
          <span>Desfase</span>
          <strong>{syncStatus.offsetFrames} frames</strong>
        </div>
        <div className="status-item">
          <span>Pérdida de señal</span>
          <strong>{syncStatus.signalLoss ? 'Sí' : 'No'}</strong>
        </div>
        <div className="status-item">
          <span>Flywheel</span>
          <strong>{FLYWHEEL_LABELS[syncStatus.flywheelState]}</strong>
        </div>
        <div className="status-item status-item-wide">
          <span>Último evento</span>
          <strong aria-live="polite">{syncStatus.lastEvent ?? '—'}</strong>
        </div>
      </div>

      <div className="sync-controls">
        <label className="field-row">
          <span>Fuente de sincronía</span>
          <select
            className="select-akai"
            aria-label="Fuente de sincronía"
            value={syncStatus.clockSource}
            onChange={(event) =>
              setSyncClockSource(event.target.value as SyncStatus['clockSource'])
            }
          >
            {CLOCK_SOURCES.map((source) => (
              <option key={source} value={source}>
                {CLOCK_SOURCE_LABELS[source]}
              </option>
            ))}
          </select>
        </label>

        <label className="check-row">
          <input
            type="checkbox"
            checked={syncStatus.wordClockConnected}
            onChange={(event) => setWordClockConnected(event.target.checked)}
          />
          <span>Word clock conectado (simulado)</span>
        </label>
        <label className="check-row">
          <input
            type="checkbox"
            checked={syncStatus.externalTimecodeConnected}
            onChange={(event) => setExternalTimecodeConnected(event.target.checked)}
          />
          <span>Timecode externo conectado (simulado)</span>
        </label>
        <label className="check-row">
          <input
            type="checkbox"
            checked={syncStatus.timecodeReceiveEnabled}
            onChange={(event) => setTimecodeReceiveEnabled(event.target.checked)}
          />
          <span>Recepción de timecode activada</span>
        </label>
        <label className="check-row">
          <input
            type="checkbox"
            checked={syncStatus.timecodeTransmitEnabled}
            onChange={(event) => setTimecodeTransmitEnabled(event.target.checked)}
          />
          <span>Transmisión de timecode activada</span>
        </label>

        <div className="field-row">
          <span>Desfase (frames)</span>
          <OffsetField value={syncStatus.offsetFrames} onChange={setSyncOffsetFrames} />
        </div>

        <div className="button-row">
          <Button
            size="sm"
            onClick={() => setSyncLock(syncStatus.lockState !== 'LOCKED')}
            disabled={!hasExternalSource}
            aria-label={
              syncStatus.lockState === 'LOCKED' ? 'Desbloquear sincronía' : 'Bloquear sincronía'
            }
          >
            {syncStatus.lockState === 'LOCKED' ? 'DESBLOQUEAR' : 'BLOQUEAR'}
          </Button>
          <Button size="sm" onClick={resync}>
            RESYNC
          </Button>
          <Button
            size="sm"
            variant={syncStatus.signalLoss ? 'success' : 'warning'}
            onClick={() => setSyncSignalLoss(!syncStatus.signalLoss)}
          >
            {syncStatus.signalLoss ? 'RESTAURAR SEÑAL' : 'SIMULAR PÉRDIDA'}
          </Button>
          <Button
            size="sm"
            onClick={() =>
              setFlywheelState(syncStatus.flywheelState === 'SPINNING' ? 'STOPPED' : 'SPINNING')
            }
          >
            {syncStatus.flywheelState === 'SPINNING' ? 'FLYWHEEL: PARAR' : 'FLYWHEEL: GIRAR'}
          </Button>
        </div>
      </div>
    </Panel>
  );
}
