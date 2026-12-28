import { create } from 'zustand';
import type {
  Project,
  Track,
  TransportState,
  MixerChannel,
  SystemSettings,
  AutolocatorMemory,
  ClipboardSlot,
  EditHistoryEntry,
  TimePosition,
} from '@/types';

type ConnectionMode = 'SIMULATOR' | 'DISCONNECTED' | 'CONNECTED' | 'ERROR' | 'UNSUPPORTED';

export interface EditSelection {
  trackId: string | null;
  start: TimePosition | null;
  end: TimePosition | null;
}

const initialProject: Project = {
  id: 'proj-001',
  name: 'Nuevo Proyecto',
  tracks: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  timecodeFormat: {
    fps: '25',
    dropFrame: false,
    subFrameMode: 'TENTH_FRAMES',
  },
  diskFormat: 'DD_PLUS',
  systemSettings: {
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
  },
};

const initialTransport: TransportState = {
  mode: 'STOPPED',
  position: {
    hours: 0,
    minutes: 0,
    seconds: 0,
    frames: 0,
    subFrames: 0,
    totalFrames: 0,
  },
  speed: 1.0,
  isChasing: false,
  isLocked: false,
};

const initialSystem: SystemSettings = {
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

export interface AppStore {
  mode: ConnectionMode;
  project: Project | null;
  connectionStatus: ConnectionMode;
  transport: TransportState;
  mixer: MixerChannel[];
  autolocator: AutolocatorMemory[];
  system: SystemSettings;
  clipboard: ClipboardSlot[];
  editHistory: EditHistoryEntry[];
  editSelection: EditSelection;
  setMode: (mode: ConnectionMode) => void;
  setProject: (project: Project | null) => void;
  newProject: () => void;
  updateTransport: (partial: Partial<TransportState>) => void;
  addTrack: (track: Track) => void;
  setMixerChannel: (channel: MixerChannel) => void;
  addAutolocatorMemory: (memory: AutolocatorMemory) => void;
  removeAutolocatorMemory: (id: number) => void;
  clearAutolocatorMemories: () => void;
  gotoAutolocatorMemory: (id: number) => void;
  setSystemSetting: (key: keyof SystemSettings, value: string) => void;
  setClipboardSlot: (id: number, cue: ClipboardSlot['cue']) => void;
  clearClipboardSlot: (id: number) => void;
  clearAllClipboard: () => void;
  setEditSelection: (selection: EditSelection) => void;
  addEditHistory: (entry: EditHistoryEntry) => void;
  undo: () => void;
  redo: () => void;
}

export const useAppStore = create<AppStore>((set) => ({
  mode: 'SIMULATOR',
  project: null,
  connectionStatus: 'SIMULATOR',
  transport: initialTransport,
  mixer: [],
  autolocator: [],
  system: initialSystem,
  clipboard: Array.from({ length: 10 }, (_, i) => ({
    id: i + 1,
    cue: null,
    sourceTrack: 0,
  })),
  editHistory: [],
  editSelection: { trackId: null, start: null, end: null },

  setMode: (mode: ConnectionMode) => set({ mode, connectionStatus: mode }),

  setProject: (project: Project | null) => set({ project }),

  newProject: () =>
    set({
      project: {
        ...initialProject,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      transport: initialTransport,
    }),

  updateTransport: (partial: Partial<TransportState>) =>
    set((state) => ({
      transport: { ...state.transport, ...partial },
    })),

  addTrack: (track: Track) =>
    set((state) => ({
      project: state.project
        ? {
            ...state.project,
            tracks: [...state.project.tracks, track],
            updatedAt: new Date().toISOString(),
          }
        : null,
    })),

  setMixerChannel: (channel: MixerChannel) =>
    set((state) => {
      const existing = state.mixer.findIndex((c) => c.id === channel.id);
      if (existing >= 0) {
        const next = [...state.mixer];
        next[existing] = channel;
        return { mixer: next };
      }
      return { mixer: [...state.mixer, channel] };
    }),

  addAutolocatorMemory: (memory: AutolocatorMemory) =>
    set((state) => ({
      autolocator: [...state.autolocator, memory],
    })),

  removeAutolocatorMemory: (id: number) =>
    set((state) => ({
      autolocator: state.autolocator.filter((m) => m.id !== id),
    })),

  clearAutolocatorMemories: () => set({ autolocator: [] }),

  gotoAutolocatorMemory: (id: number) =>
    set((state) => {
      const memory = state.autolocator.find((m) => m.id === id);
      if (!memory) return {};
      return {
        transport: { ...state.transport, position: memory.timecode },
      };
    }),

  setSystemSetting: (key: keyof SystemSettings, value: string) =>
    set((state) => ({
      system: { ...state.system, [key]: value as SystemSettings[keyof SystemSettings] },
    })),

  setClipboardSlot: (id: number, cue: ClipboardSlot['cue']) =>
    set((state) => {
      const slot = state.clipboard.find((s) => s.id === id);
      if (!slot) return {};
      const next = [...state.clipboard];
      next[next.findIndex((s) => s.id === id)] = { ...slot, cue };
      return { clipboard: next };
    }),

  clearClipboardSlot: (id: number) =>
    set((state) => {
      const slot = state.clipboard.find((s) => s.id === id);
      if (!slot) return {};
      const next = [...state.clipboard];
      next[next.findIndex((s) => s.id === id)] = { ...slot, cue: null };
      return { clipboard: next };
    }),

  clearAllClipboard: () =>
    set((state) => ({
      clipboard: state.clipboard.map((s) => ({ ...s, cue: null })),
    })),

  setEditSelection: (selection: EditSelection) => set({ editSelection: selection }),

  addEditHistory: (entry: EditHistoryEntry) =>
    set((state) => ({ editHistory: [...state.editHistory, entry] })),

  undo: () =>
    set((state) => {
      const last = state.editHistory[state.editHistory.length - 1];
      if (!last || !last.canUndo) return {};
      return { editHistory: [...state.editHistory, { ...last, canUndo: false, canRedo: true }] };
    }),

  redo: () =>
    set((state) => {
      const last = state.editHistory[state.editHistory.length - 1];
      if (!last || !last.canRedo) return {};
      return { editHistory: [...state.editHistory, { ...last, canUndo: true, canRedo: false }] };
    }),
}));
