export type ConnectionMode = 'SIMULATOR' | 'DISCONNECTED' | 'CONNECTED' | 'ERROR' | 'UNSUPPORTED';

export interface AppState {
  mode: ConnectionMode;
  project: Project | null;
  connectionStatus: ConnectionMode;
}

export interface Project {
  id: string;
  name: string;
  tracks: Track[];
  createdAt: string;
  updatedAt: string;
}

export interface Track {
  id: string;
  number: number;
  name: string;
  muted: boolean;
  armed: boolean;
  level: number;
  pan: number;
  cues: Cue[];
}

export interface Cue {
  id: string;
  name: string;
  start: number; // frames
  end: number; // frames
  trackId: string;
}

export interface TimePosition {
  hours: number;
  minutes: number;
  seconds: number;
  frames: number;
  totalFrames: number;
}

export interface AutolocatorMemory {
  id: number; // 00-99
  timecode: string;
  name?: string;
}

export interface TransportState {
  playing: boolean;
  recording: boolean;
  recordArmed: boolean;
  position: TimePosition;
  speed: number; // 1.0 = normal
}

export interface MixerChannel {
  id: string;
  name: string;
  fader: number; // 0-100
  pan: number; // -100 to 100
  mute: boolean;
  solo: boolean;
  output: 'A' | 'B' | 'AB';
}

export interface SystemSettings {
  diskFormat: 'DD8 Plus' | 'DL1500' | 'DR16';
  scsiId: string;
  meterSource: 'PROGRAM' | 'INPUT' | 'MIX A' | 'MIX B';
}
