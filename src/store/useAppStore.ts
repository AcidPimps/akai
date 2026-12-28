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
  Library,
  LibraryClip,
  GroupPreset,
  Macro,
  MacroCommand,
  RecordingState,
  SerializedProject,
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
  libraries: Library[];
  activeLibrary: Library | null;
  groups: GroupPreset[];
  macros: Macro[];
  recording: RecordingState;
  meterLevels: Record<string, number>;
  projectPath: string | null;
  isDirty: boolean;
  setMode: (mode: ConnectionMode) => void;
  setProject: (project: Project | null) => void;
  newProject: () => void;
  openProject: (serialized: SerializedProject) => void;
  saveProject: () => SerializedProject | null;
  closeProject: () => void;
  setProjectName: (name: string) => void;
  markSaved: () => void;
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
  createLibrary: (name: string) => void;
  deleteLibrary: (id: string) => void;
  setActiveLibrary: (id: string | null) => void;
  addLibraryClip: (libraryId: string, clip: LibraryClip) => void;
  removeLibraryClip: (libraryId: string, clipId: string) => void;
  insertFromLibrary: (libraryId: string, clipId: string, trackId: string) => void;
  createGroup: (name: string, trackIds: string[]) => void;
  deleteGroup: (id: string) => void;
  recallGroup: (id: string) => void;
  createMacro: (name: string, commands: MacroCommand[]) => void;
  deleteMacro: (id: string) => void;
  runMacro: (id: string) => void;
  resetLibraryGroupsMacros: () => void;
  setRecordingState: (partial: Partial<RecordingState>) => void;
  armTrack: (trackId: string) => void;
  disarmTrack: (trackId: string) => void;
  setMeterLevel: (trackId: string, level: number) => void;
}

let libCounter = 0;
let grpCounter = 0;
let macroCounter = 0;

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
  libraries: [],
  activeLibrary: null,
  groups: [],
  macros: [],
  recording: {
    isRecording: false,
    isArmed: false,
    armedTracks: [],
    recordMode: 'NORMAL',
    punchMode: 'NORMAL',
    inputSource: 'ANALOG',
  },
  meterLevels: {},
  projectPath: null,
  isDirty: false,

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
      projectPath: null,
      isDirty: true,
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
      isDirty: true,
    })),

  setMixerChannel: (channel: MixerChannel) =>
    set((state) => {
      const existing = state.mixer.findIndex((c) => c.id === channel.id);
      if (existing >= 0) {
        const next = [...state.mixer];
        next[existing] = channel;
        return { mixer: next, isDirty: true };
      }
      return { mixer: [...state.mixer, channel], isDirty: true };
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

  createLibrary: (name: string) =>
    set((state) => {
      libCounter += 1;
      const library: Library = {
        id: `lib-${libCounter}`,
        name,
        clips: [],
      };
      return { libraries: [...state.libraries, library] };
    }),

  deleteLibrary: (id: string) =>
    set((state) => {
      const next = state.libraries.filter((l) => l.id !== id);
      return {
        libraries: next,
        activeLibrary: state.activeLibrary?.id === id ? null : state.activeLibrary,
      };
    }),

  setActiveLibrary: (id: string | null) =>
    set((state) => {
      const library = id ? (state.libraries.find((l) => l.id === id) ?? null) : null;
      return { activeLibrary: library };
    }),

  addLibraryClip: (libraryId: string, clip: LibraryClip) =>
    set((state) => {
      const library = state.libraries.find((l) => l.id === libraryId);
      if (!library) return {};
      const next = state.libraries.map((l) =>
        l.id === libraryId ? { ...l, clips: [...l.clips, clip] } : l
      );
      return { libraries: next };
    }),

  removeLibraryClip: (libraryId: string, clipId: string) =>
    set((state) => {
      const library = state.libraries.find((l) => l.id === libraryId);
      if (!library) return {};
      const next = state.libraries.map((l) =>
        l.id === libraryId ? { ...l, clips: l.clips.filter((c) => c.id !== clipId) } : l
      );
      return { libraries: next };
    }),

  insertFromLibrary: (libraryId: string, clipId: string, trackId: string) =>
    set((state) => {
      const library = state.libraries.find((l) => l.id === libraryId);
      if (!library) return {};
      const clip = library.clips.find((c) => c.id === clipId);
      if (!clip) return {};
      const project = state.project;
      if (!project) return {};
      const nextProject = {
        ...project,
        tracks: project.tracks.map((t) =>
          t.id === trackId ? { ...t, cues: [...t.cues, { ...clip.cue }] } : t
        ),
        updatedAt: new Date().toISOString(),
      };
      return { project: nextProject };
    }),

  createGroup: (name: string, trackIds: string[]) =>
    set((state) => {
      grpCounter += 1;
      const group: GroupPreset = {
        id: `grp-${grpCounter}`,
        name,
        trackIds,
      };
      return { groups: [...state.groups, group] };
    }),

  deleteGroup: (id: string) =>
    set((state) => ({ groups: state.groups.filter((g) => g.id !== id) })),

  recallGroup: (id: string) =>
    set((state) => {
      const group = state.groups.find((g) => g.id === id);
      if (!group) return {};
      return {
        editSelection: { trackId: group.trackIds[0] ?? null, start: null, end: null },
      };
    }),

  createMacro: (name: string, commands: MacroCommand[]) =>
    set((state) => {
      macroCounter += 1;
      const macro: Macro = {
        id: `macro-${macroCounter}`,
        name,
        commands,
      };
      return { macros: [...state.macros, macro] };
    }),

  deleteMacro: (id: string) =>
    set((state) => ({ macros: state.macros.filter((m) => m.id !== id) })),

  runMacro: (id: string) =>
    set((state) => {
      const macro = state.macros.find((m) => m.id === id);
      if (!macro) return {};
      return { editHistory: [...state.editHistory] };
    }),

  resetLibraryGroupsMacros: () => {
    libCounter = 0;
    grpCounter = 0;
    macroCounter = 0;
    set({
      libraries: [],
      activeLibrary: null,
      groups: [],
      macros: [],
      clipboard: Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        cue: null,
        sourceTrack: 0,
      })),
      editHistory: [],
      editSelection: { trackId: null, start: null, end: null },
      recording: {
        isRecording: false,
        isArmed: false,
        armedTracks: [],
        recordMode: 'NORMAL',
        punchMode: 'NORMAL',
        inputSource: 'ANALOG',
      },
      meterLevels: {},
    });
  },

  setRecordingState: (partial: Partial<RecordingState>) =>
    set((state) => ({
      recording: { ...state.recording, ...partial },
    })),

  armTrack: (trackId: string) =>
    set((state) => {
      const already = state.recording.armedTracks.includes(trackId);
      if (already) return {};
      return {
        recording: {
          ...state.recording,
          armedTracks: [...state.recording.armedTracks, trackId],
          isArmed: true,
        },
      };
    }),

  disarmTrack: (trackId: string) =>
    set((state) => {
      const next = state.recording.armedTracks.filter((id) => id !== trackId);
      return {
        recording: {
          ...state.recording,
          armedTracks: next,
          isArmed: next.length > 0,
        },
      };
    }),

  setMeterLevel: (trackId: string, level: number) =>
    set((state) => ({
      meterLevels: { ...state.meterLevels, [trackId]: Math.max(0, Math.min(100, level)) },
    })),

  openProject: (serialized: SerializedProject) =>
    set((state) => {
      const project: Project = {
        ...serialized.project,
        updatedAt: new Date().toISOString(),
      };
      const mixer: MixerChannel[] = project.tracks.map((t) => ({
        id: `mix-${t.id}`,
        trackId: t.id,
        fader: t.level,
        pan: t.pan,
        mute: t.muted,
        solo: false,
        output: { type: 'A' },
      }));
      const autolocator: AutolocatorMemory[] = serialized.locatorMemories.map((m) => ({
        id: m.id,
        timecode: m.timecode,
      }));
      const clipboard: ClipboardSlot[] = serialized.clipboardSlots.map((s) => ({
        id: s.id,
        cue: s.cue,
        sourceTrack: s.sourceTrack,
      }));
      return {
        project,
        mixer,
        autolocator,
        clipboard,
        projectPath: null,
        isDirty: false,
        recording: {
          ...state.recording,
          isRecording: false,
          isArmed: false,
          armedTracks: [],
        },
        meterLevels: {},
      };
    }),

  saveProject: () => {
    const state = useAppStore.getState();
    if (!state.project) return null;
    const serialized: SerializedProject = {
      version: '1.0.0',
      project: state.project,
      systemSettings: state.system,
      locatorMemories: state.autolocator.map((m) => ({
        id: m.id,
        timecode: m.timecode,
      })),
      clipboardSlots: state.clipboard.map((s) => ({
        id: s.id,
        cue: s.cue,
        sourceTrack: s.sourceTrack,
      })),
      editHistory: state.editHistory,
    };
    set({ isDirty: false, projectPath: state.projectPath ?? 'project.json' });
    return serialized;
  },

  closeProject: () =>
    set(() => ({
      project: null,
      mixer: [],
      autolocator: [],
      clipboard: Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        cue: null,
        sourceTrack: 0,
      })),
      projectPath: null,
      isDirty: false,
      recording: {
        isRecording: false,
        isArmed: false,
        armedTracks: [],
        recordMode: 'NORMAL',
        punchMode: 'NORMAL',
        inputSource: 'ANALOG',
      },
      meterLevels: {},
    })),

  setProjectName: (name: string) =>
    set((state) => {
      if (!state.project) return {};
      return {
        project: { ...state.project, name, updatedAt: new Date().toISOString() },
        isDirty: true,
      };
    }),

  markSaved: () => set({ isDirty: false }),
}));
