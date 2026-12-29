import type {
  SystemSettings,
  DigitalSync,
  RecordMonitorMode,
  JogResolution,
  MeterMode,
  PunchMode,
} from '@/types';

export const SAMPLE_RATES: readonly number[] = [32000, 44100, 48000, 88200, 96000];

export type SystemSettingValue = number | string | boolean;

const DIGITAL_SYNCS: readonly DigitalSync[] = [
  'INTERNAL_CLOCK',
  'DIGITAL_INPUT',
  'PAL_SECAM_VIDEO',
  'NTSC_29_97_VIDEO',
  'NTSC_30_VIDEO',
  'WORDCLOCK',
];

const RECORD_MONITOR_MODES: readonly RecordMonitorMode[] = ['RECORD_AND_STOP', 'RECORD_ONLY'];

const JOG_RESOLUTIONS: readonly JogResolution[] = ['NORMAL', 'FINE'];

const METER_MODES: readonly MeterMode[] = ['NORMAL', 'HOLD'];

const PUNCH_MODES: readonly PunchMode[] = ['NORMAL', 'TRACK_KEYS', 'PRIMED'];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function isIncluded<T extends string>(value: string, allowed: readonly T[]): value is T {
  return allowed.some((option) => option === value);
}

export function applySystemSetting(
  current: SystemSettings,
  key: keyof SystemSettings,
  value: SystemSettingValue
): SystemSettings | null {
  switch (key) {
    case 'sampleRate':
      return typeof value === 'number' && SAMPLE_RATES.includes(value)
        ? { ...current, sampleRate: value }
        : null;
    case 'digitalSync':
      return typeof value === 'string' && isIncluded(value, DIGITAL_SYNCS)
        ? { ...current, digitalSync: value }
        : null;
    case 'emphasis':
      return typeof value === 'boolean' ? { ...current, emphasis: value } : null;
    case 'autoDigitalInput':
      return typeof value === 'boolean' ? { ...current, autoDigitalInput: value } : null;
    case 'crossFadeTime':
      return typeof value === 'number' && Number.isFinite(value)
        ? { ...current, crossFadeTime: Math.round(clamp(value, 0, 80)) }
        : null;
    case 'recordMonitor':
      return typeof value === 'string' && isIncluded(value, RECORD_MONITOR_MODES)
        ? { ...current, recordMonitor: value }
        : null;
    case 'recordPunchMode':
      return typeof value === 'string' && isIncluded(value, PUNCH_MODES)
        ? { ...current, recordPunchMode: value }
        : null;
    case 'jogResolution':
      return typeof value === 'string' && isIncluded(value, JOG_RESOLUTIONS)
        ? { ...current, jogResolution: value }
        : null;
    case 'maxJogSpeed':
      return typeof value === 'number' && Number.isFinite(value)
        ? { ...current, maxJogSpeed: Math.round(clamp(value, 1, 5)) }
        : null;
    case 'maxSpoolSpeed':
      return typeof value === 'number' && Number.isFinite(value)
        ? { ...current, maxSpoolSpeed: Math.round(clamp(value, 1, 5)) }
        : null;
    case 'meterMode':
      return typeof value === 'string' && isIncluded(value, METER_MODES)
        ? { ...current, meterMode: value }
        : null;
    case 'lcdContrast':
      return typeof value === 'number' && Number.isFinite(value)
        ? { ...current, lcdContrast: Math.round(clamp(value, 0, 100)) }
        : null;
    default:
      return null;
  }
}

export const DEFAULT_SYSTEM_SETTINGS: SystemSettings = {
  sampleRate: 48000,
  digitalSync: 'INTERNAL_CLOCK',
  emphasis: false,
  autoDigitalInput: false,
  crossFadeTime: 0,
  recordMonitor: 'RECORD_AND_STOP',
  recordPunchMode: 'NORMAL',
  jogResolution: 'NORMAL',
  maxJogSpeed: 1,
  maxSpoolSpeed: 1,
  meterMode: 'NORMAL',
  lcdContrast: 50,
};
