/**
 * Tipos de dominio para el simulador Akai DD8 Plus + DL1500.
 *
 * Basado en: Akai DD8 Plus Operator's Manual, versión 2.20, septiembre de 1998.
 * Referencias específicas incluidas en cada sección.
 *
 * Reglas:
 * - Sin dependencias de UI.
 * - Sin comportamiento de hardware inventado.
 * - Todas las posiciones de tiempo usan enteros (frames/ticks).
 */

import type { TimePosition, TimecodeFormatConfig } from './timecode';

/* ============================================================================
   2.0 ConnectionMode
   ============================================================================ */

export type ConnectionMode = 'SIMULATOR' | 'DISCONNECTED' | 'CONNECTED' | 'ERROR' | 'UNSUPPORTED';

/* ============================================================================
   2.1 Project
   ============================================================================ */

export type DiskFormat =
  'DD_PLUS' | 'MACINTOSH' | 'EXTENDED' | 'NORMAL' | 'UNFORMATTED' | 'UNKNOWN';

export interface Project {
  id: string;
  name: string; // Máximo 10 caracteres
  tracks: Track[];
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  timecodeFormat: TimecodeFormatConfig;
  diskFormat: DiskFormat;
  systemSettings: SystemSettings;
}

/* ============================================================================
   2.4 Track
   ============================================================================ */

export interface Track {
  id: string;
  number: number; // 1-8
  name: string;
  cues: Cue[];
  muted: boolean;
  armed: boolean;
  level: number; // 0-100
  pan: number; // -100 a 100
}

/* ============================================================================
   2.5 VirtualTrack
   ============================================================================ */

export interface VirtualTrack {
  id: string;
  number: number;
  trackMapping: TrackMapping;
}

/* ============================================================================
   2.6 TrackMapping
   ============================================================================ */

export interface TrackMapping {
  virtualTrack: number;
  physicalTrack: number; // 1-8
}

/* ============================================================================
   2.7 Cue
   ============================================================================ */

export interface Cue {
  id: string;
  name: string;
  start: TimePosition; // IN point
  end: TimePosition; // OUT point
  trackId: string;
  duration: number; // end.totalFrames - start.totalFrames (derivado)
}

/* ============================================================================
   2.8 Marker
   ============================================================================ */

export type MarkerType = 'IN' | 'OUT' | 'MARK' | 'SYNC';

export interface Marker {
  type: MarkerType;
  position: TimePosition;
  name?: string;
}

/* ============================================================================
   2.9 LocatorMemory (alias: AutolocatorMemory for backward compatibility)
   ============================================================================ */

export interface LocatorMemory {
  id: number; // 0-99
  timecode: TimePosition;
  name?: string;
}

/** Alias para compatibilidad con código existente */
export type AutolocatorMemory = LocatorMemory;

/* ============================================================================
   2.10 ClipboardSlot
   ============================================================================ */

export interface ClipboardSlot {
  id: number; // 1-10
  cue: Cue | null;
  sourceTrack: number;
}

/* ============================================================================
   2.11 Library
   ============================================================================ */

export interface Library {
  id: string;
  name: string;
  clips: LibraryClip[];
}

/* ============================================================================
   2.12 LibraryClip
   ============================================================================ */

export interface LibraryClip {
  id: string;
  name: string;
  cue: Cue;
  duration: number;
}

/* ============================================================================
   2.13 EditOperation
   ============================================================================ */

export type EditOperationType =
  | 'COPY'
  | 'CUT'
  | 'ERASE'
  | 'DISCARD'
  | 'PASTE'
  | 'OVERLAY'
  | 'INSERT'
  | 'SPLIT'
  | 'TRIM'
  | 'UNDO'
  | 'REDO';

export interface EditOperation {
  id: string;
  type: EditOperationType;
  timestamp: string; // ISO 8601
  sourceCueIds: string[];
  targetCueId: string | null;
  parameters: Record<string, unknown>;
}

/* ============================================================================
   2.14 EditHistoryEntry
   ============================================================================ */

export interface EditHistoryEntry {
  id: string;
  operation: EditOperation;
  canUndo: boolean;
  canRedo: boolean;
}

/* ============================================================================
   2.15 MixerChannel
   ============================================================================ */

export interface MixerChannel {
  id: string;
  trackId: string;
  fader: number; // 0-100
  pan: number; // -100 a 100
  mute: boolean;
  solo: boolean;
  output: OutputAssignment;
}

/* ============================================================================
   2.16 OutputAssignment
   ============================================================================ */

export type OutputType = 'A' | 'B' | 'AB';

export interface OutputAssignment {
  type: OutputType;
}

/* ============================================================================
   2.17 RecordingState
   ============================================================================ */

export type RecordMode = 'NORMAL' | 'DESTRUCTIVE';
export type PunchMode = 'NORMAL' | 'TRACK_KEYS' | 'PRIMED';
export type InputSource = 'ANALOG' | 'DIGITAL';

export interface RecordingState {
  isRecording: boolean;
  isArmed: boolean;
  armedTracks: string[];
  recordMode: RecordMode;
  punchMode: PunchMode;
  inputSource: InputSource;
}

/* ============================================================================
   2.18 TransportState
   ============================================================================ */

export type TransportMode =
  'STOPPED' | 'PLAYING' | 'RECORDING' | 'REWINDING' | 'FAST_FORWARDING' | 'JOGGING' | 'SPOOLING';

export interface TransportState {
  mode: TransportMode;
  position: TimePosition; // NOW TIME
  speed: number; // 1.0 = normal
  isChasing: boolean;
  isLocked: boolean;
}

/* ============================================================================
   2.19 SystemSettings
   ============================================================================ */

export type DigitalSync =
  | 'INTERNAL_CLOCK'
  | 'DIGITAL_INPUT'
  | 'PAL_SECAM_VIDEO'
  | 'NTSC_29_97_VIDEO'
  | 'NTSC_30_VIDEO'
  | 'WORDCLOCK';

export type RecordMonitorMode = 'RECORD_AND_STOP' | 'RECORD_ONLY';
export type JogResolution = 'NORMAL' | 'FINE';
export type MeterMode = 'NORMAL' | 'HOLD';

export interface SystemSettings {
  sampleRate: number; // 32000, 44100, 48000, 88200, 96000
  digitalSync: DigitalSync;
  emphasis: boolean;
  autoDigitalInput: boolean;
  crossFadeTime: number; // 0-80 ms
  recordMonitor: RecordMonitorMode;
  recordPunchMode: PunchMode;
  jogResolution: JogResolution;
  maxJogSpeed: number; // 1-5x
  maxSpoolSpeed: number; // 1-5x
  meterMode: MeterMode;
  lcdContrast: number; // 0-100
}

/* ============================================================================
   2.20 DeviceStatus
   ============================================================================ */

export interface DeviceStatus {
  writeProtected: boolean;
  diskActivity: boolean;
  wordClockReceived: boolean;
  timecodeReceived: boolean;
  diskFormat: DiskFormat;
  freeSpaceMB: number;
}

/* ============================================================================
   2.21 SyncStatus (estado visual de sincronía, sin hardware)
   ============================================================================ */

export type SyncClockSource =
  'INTERNAL_CLOCK' | 'WORD_CLOCK' | 'EXTERNAL_TIMECODE' | 'DIGITAL_INPUT';

export type SyncLockState = 'LOCKED' | 'UNLOCKED' | 'NO_LOCK';
export type FlywheelState = 'STOPPED' | 'SPINNING' | 'UNKNOWN';

export interface SyncStatus {
  clockSource: SyncClockSource;
  wordClockConnected: boolean;
  externalTimecodeConnected: boolean;
  timecodeReceiveEnabled: boolean;
  timecodeTransmitEnabled: boolean;
  lockState: SyncLockState;
  offsetFrames: number;
  signalLoss: boolean;
  flywheelState: FlywheelState;
  lastEvent: string | null;
}

/* ============================================================================
   2.22 DiagnosticEvent (eventos simulados del diagnóstico)
   ============================================================================ */

export type DiagnosticLevel = 'INFO' | 'WARN' | 'ERROR';

export interface DiagnosticEvent {
  id: string;
  timestamp: string;
  level: DiagnosticLevel;
  source: string;
  message: string;
  simulated: boolean;
}

/* ============================================================================
   2.23 Macro
   ============================================================================ */

export type MacroCommandType =
  | 'PLAY'
  | 'STOP'
  | 'RECORD'
  | 'REWIND'
  | 'FAST_FORWARD'
  | 'STORE_IN'
  | 'STORE_OUT'
  | 'STORE_MARK'
  | 'SYNC_TOGGLE'
  | 'REHEARSE_TOGGLE'
  | 'AUTO_PUNCH_TOGGLE'
  | 'REC_TRACK_1'
  | 'REC_TRACK_2'
  | 'REC_TRACK_3'
  | 'REC_TRACK_4'
  | 'REC_TRACK_5'
  | 'REC_TRACK_6'
  | 'REC_TRACK_7'
  | 'REC_TRACK_8'
  | 'BPH_RCV_RESYNC'
  | 'BPH_GEN_RESYNC';

export interface MacroCommand {
  type: MacroCommandType;
  parameter: string | null;
}

export interface Macro {
  id: string;
  name: string;
  commands: MacroCommand[];
}

/* ============================================================================
   2.24 GroupPreset
   ============================================================================ */

export interface GroupPreset {
  id: string;
  name: string;
  trackIds: string[];
}

/* ============================================================================
   2.25 SerializedProject (para persistencia)
   ============================================================================ */

export interface SerializedProject {
  version: string; // "1.1.0"
  project: Project;
  systemSettings: SystemSettings;
  locatorMemories: LocatorMemory[];
  clipboardSlots: ClipboardSlot[];
  editHistory: EditHistoryEntry[];
  trackMappings: TrackMapping[];
}
