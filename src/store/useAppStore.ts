import { create } from 'zustand';
import type {
  AppState,
  ConnectionMode,
  Project,
  Track,
  TransportState,
  MixerChannel,
  SystemSettings,
  AutolocatorMemory,
} from '@/types';

const initialProject: Project = {
  id: 'proj-001',
  name: 'Nuevo Proyecto',
  tracks: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const initialTransport: TransportState = {
  playing: false,
  recording: false,
  recordArmed: false,
  position: { hours: 0, minutes: 0, seconds: 0, frames: 0, totalFrames: 0 },
  speed: 1.0,
};

const initialSystem: SystemSettings = {
  diskFormat: 'DD8 Plus',
  scsiId: '0',
  meterSource: 'PROGRAM',
};

export const useAppStore = create<
  AppState & {
    transport: TransportState;
    mixer: MixerChannel[];
    autolocator: AutolocatorMemory[];
    system: SystemSettings;
    setMode: (mode: ConnectionMode) => void;
    setProject: (project: Project | null) => void;
    newProject: () => void;
    updateTransport: (partial: Partial<TransportState>) => void;
    addTrack: (track: Track) => void;
    setMixerChannel: (channel: MixerChannel) => void;
    addAutolocatorMemory: (memory: AutolocatorMemory) => void;
    setSystemSetting: (key: keyof SystemSettings, value: string) => void;
  }
>((set) => ({
  mode: 'SIMULATOR',
  project: null,
  connectionStatus: 'SIMULATOR',
  transport: initialTransport,
  mixer: [],
  autolocator: [],
  system: initialSystem,

  setMode: (mode) => set({ mode, connectionStatus: mode }),

  setProject: (project) => set({ project }),

  newProject: () =>
    set({
      project: {
        ...initialProject,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      transport: initialTransport,
    }),

  updateTransport: (partial) =>
    set((state) => ({
      transport: { ...state.transport, ...partial },
    })),

  addTrack: (track) =>
    set((state) => ({
      project: state.project
        ? {
            ...state.project,
            tracks: [...state.project.tracks, track],
            updatedAt: new Date().toISOString(),
          }
        : null,
    })),

  setMixerChannel: (channel) =>
    set((state) => {
      const existing = state.mixer.findIndex((c) => c.id === channel.id);
      if (existing >= 0) {
        const next = [...state.mixer];
        next[existing] = channel;
        return { mixer: next };
      }
      return { mixer: [...state.mixer, channel] };
    }),

  addAutolocatorMemory: (memory) =>
    set((state) => ({
      autolocator: [...state.autolocator, memory],
    })),

  setSystemSetting: (key: keyof SystemSettings, value: string) =>
    set((state) => ({
      system: { ...state.system, [key]: value },
    })),
}));
