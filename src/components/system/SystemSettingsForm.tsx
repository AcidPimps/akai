import { useEffect, useState, type ReactNode } from 'react';
import { useAppStore } from '@/store/useAppStore';
import type {
  SystemSettings,
  RecordMonitorMode,
  PunchMode,
  JogResolution,
  MeterMode,
} from '@/types';
import { SAMPLE_RATES } from '@/utils/systemSettings';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';

const DIGITAL_SYNC_OPTIONS: SystemSettings['digitalSync'][] = [
  'INTERNAL_CLOCK',
  'DIGITAL_INPUT',
  'PAL_SECAM_VIDEO',
  'NTSC_29_97_VIDEO',
  'NTSC_30_VIDEO',
  'WORDCLOCK',
];

const RECORD_MONITOR_OPTIONS: RecordMonitorMode[] = ['RECORD_AND_STOP', 'RECORD_ONLY'];

const PUNCH_MODES: PunchMode[] = ['NORMAL', 'TRACK_KEYS', 'PRIMED'];

const JOG_RESOLUTIONS: JogResolution[] = ['NORMAL', 'FINE'];

const METER_MODES: MeterMode[] = ['NORMAL', 'HOLD'];

interface SettingRowProps {
  label: string;
  children: ReactNode;
}

function SettingRow({ label, children }: SettingRowProps) {
  return (
    <div className="setting-row">
      <span className="setting-label">{label}</span>
      <div className="setting-control">{children}</div>
    </div>
  );
}

interface NumberFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

function NumberField({ label, value, min, max, onChange }: NumberFieldProps) {
  const [text, setText] = useState(String(value));

  useEffect(() => {
    setText(String(value));
  }, [value]);

  return (
    <input
      type="number"
      className="input-akai"
      aria-label={label}
      min={min}
      max={max}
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

export function SystemSettingsForm() {
  const {
    system,
    systemSettingsBeforeReset,
    setSystemSetting,
    resetSystemSettings,
    undoSystemSettingsReset,
    addDiagnostic,
  } = useAppStore((state) => ({
    system: state.system,
    systemSettingsBeforeReset: state.systemSettingsBeforeReset,
    setSystemSetting: state.setSystemSetting,
    resetSystemSettings: state.resetSystemSettings,
    undoSystemSettingsReset: state.undoSystemSettingsReset,
    addDiagnostic: state.addDiagnostic,
  }));

  const [confirmReset, setConfirmReset] = useState(false);

  const handleReset = () => {
    resetSystemSettings();
    addDiagnostic('INFO', 'SYSTEM', 'Configuración restablecida a valores predeterminados');
    setConfirmReset(false);
  };

  const handleUndoReset = () => {
    undoSystemSettingsReset();
    addDiagnostic('INFO', 'SYSTEM', 'Restablecimiento de configuración deshecho');
  };

  return (
    <Panel className="panel system-settings">
      <div className="label">System Settings y preferencias</div>

      <div className="setting-group">
        <div className="setting-group-title">Audio y reloj</div>
        <SettingRow label="Tasa de muestreo">
          <select
            className="select-akai"
            aria-label="Tasa de muestreo"
            value={system.sampleRate}
            onChange={(event) => setSystemSetting('sampleRate', Number(event.target.value))}
          >
            {SAMPLE_RATES.map((rate) => (
              <option key={rate} value={rate}>
                {rate} Hz
              </option>
            ))}
          </select>
        </SettingRow>
        <SettingRow label="Sincronía digital">
          <select
            className="select-akai"
            aria-label="Sincronía digital"
            value={system.digitalSync}
            onChange={(event) => setSystemSetting('digitalSync', event.target.value)}
          >
            {DIGITAL_SYNC_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </SettingRow>
        <SettingRow label="Enfase digital">
          <label className="check-row">
            <input
              type="checkbox"
              checked={system.emphasis}
              onChange={(event) => setSystemSetting('emphasis', event.target.checked)}
            />
            <span>Activado</span>
          </label>
        </SettingRow>
        <SettingRow label="Entrada digital automática">
          <label className="check-row">
            <input
              type="checkbox"
              checked={system.autoDigitalInput}
              onChange={(event) => setSystemSetting('autoDigitalInput', event.target.checked)}
            />
            <span>Activado</span>
          </label>
        </SettingRow>
        <SettingRow label="Crossfade (0-80 ms)">
          <NumberField
            label="Tiempo de crossfade"
            value={system.crossFadeTime}
            min={0}
            max={80}
            onChange={(value) => setSystemSetting('crossFadeTime', value)}
          />
        </SettingRow>
        <SettingRow label="Velocidad máxima de jog (1-5x)">
          <NumberField
            label="Velocidad máxima de jog"
            value={system.maxJogSpeed}
            min={1}
            max={5}
            onChange={(value) => setSystemSetting('maxJogSpeed', value)}
          />
        </SettingRow>
        <SettingRow label="Velocidad máxima de spool (1-5x)">
          <NumberField
            label="Velocidad máxima de spool"
            value={system.maxSpoolSpeed}
            min={1}
            max={5}
            onChange={(value) => setSystemSetting('maxSpoolSpeed', value)}
          />
        </SettingRow>
      </div>

      <div className="setting-group">
        <div className="setting-group-title">Grabación, punch y jog</div>
        <SettingRow label="Monitorización">
          <select
            className="select-akai"
            aria-label="Monitorización"
            value={system.recordMonitor}
            onChange={(event) => setSystemSetting('recordMonitor', event.target.value)}
          >
            {RECORD_MONITOR_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </SettingRow>
        <SettingRow label="Modo de punch">
          <select
            className="select-akai"
            aria-label="Modo de punch"
            value={system.recordPunchMode}
            onChange={(event) => setSystemSetting('recordPunchMode', event.target.value)}
          >
            {PUNCH_MODES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </SettingRow>
        <SettingRow label="Resolución de jog">
          <select
            className="select-akai"
            aria-label="Resolución de jog"
            value={system.jogResolution}
            onChange={(event) => setSystemSetting('jogResolution', event.target.value)}
          >
            {JOG_RESOLUTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </SettingRow>
        <SettingRow label="Modo de medidores">
          <select
            className="select-akai"
            aria-label="Modo de medidores"
            value={system.meterMode}
            onChange={(event) => setSystemSetting('meterMode', event.target.value)}
          >
            {METER_MODES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </SettingRow>
      </div>

      <div className="setting-group">
        <div className="setting-group-title">Pantalla</div>
        <SettingRow label="Contraste de LCD (0-100)">
          <div className="range-row">
            <input
              type="range"
              min={0}
              max={100}
              value={system.lcdContrast}
              aria-label="Contraste de LCD"
              onChange={(event) => setSystemSetting('lcdContrast', Number(event.target.value))}
            />
            <span className="mono">{system.lcdContrast}</span>
          </div>
        </SettingRow>
      </div>

      <div className="button-row">
        <Button size="sm" variant="warning" onClick={() => setConfirmReset(true)}>
          RESTABLECER VALORES
        </Button>
        <Button
          size="sm"
          onClick={handleUndoReset}
          disabled={systemSettingsBeforeReset === null}
          aria-label="Deshacer restablecimiento de configuración"
        >
          DESHACER RESTABLECIMIENTO
        </Button>
      </div>

      <Dialog
        open={confirmReset}
        title="Restablecer configuración"
        onClose={() => setConfirmReset(false)}
        onConfirm={handleReset}
        confirmLabel="Restablecer"
        danger
      >
        <div className="dialog-body">
          Se restaurarán los valores predeterminados de System Settings. La acción puede deshacerse
          una vez.
        </div>
      </Dialog>
    </Panel>
  );
}
