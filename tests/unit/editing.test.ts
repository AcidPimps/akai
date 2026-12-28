import { describe, it, expect } from 'vitest';
import type {
  Project,
  Track,
  Cue,
  TimePosition,
  TimecodeFormatConfig,
  EditOperation,
} from '@/types';
import {
  copySelection,
  cutSelection,
  eraseSelection,
  discardChanges,
  pasteClipboard,
  overlayClipboard,
  insertClipboard,
  splitCue,
  trimCue,
  applyUndo,
  applyRedo,
  makeHistoryEntry,
  type EditContext,
} from '@/utils/editing';

const config: TimecodeFormatConfig = { fps: '25', dropFrame: false, subFrameMode: 'TENTH_FRAMES' };

function tp(totalFrames: number): TimePosition {
  const h = Math.floor(totalFrames / (25 * 3600));
  const r = totalFrames % (25 * 3600);
  const m = Math.floor(r / (25 * 60));
  const r2 = r % (25 * 60);
  const s = Math.floor(r2 / 25);
  const f = r2 % 25;
  return { hours: h, minutes: m, seconds: s, frames: f, subFrames: 0, totalFrames };
}

function makeCue(id: string, name: string, start: number, end: number, trackId: string): Cue {
  return {
    id,
    name,
    start: tp(start),
    end: tp(end),
    trackId,
    duration: end - start,
  };
}

function makeTrack(id: string, number: number, cues: Cue[] = []): Track {
  return { id, number, name: `T${number}`, cues, muted: false, armed: false, level: 50, pan: 0 };
}

function makeProject(tracks: Track[] = []): Project {
  return {
    id: 'proj-1',
    name: 'Proyecto Test',
    tracks,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    timecodeFormat: config,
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
}

function contextWith(
  trackId: string | null,
  start: number | null,
  end: number | null,
  project: Project
): EditContext {
  return {
    project,
    selection: {
      trackId,
      start: start === null ? null : tp(start),
      end: end === null ? null : tp(end),
    },
  };
}

describe('editing engine', () => {
  describe('copySelection', () => {
    it('copia los cues del rango seleccionado sin mutar el original', () => {
      const track = makeTrack('t-1', 1, [makeCue('c-1', 'Cue 1', 0, 25, 't-1')]);
      const project = makeProject([track]);
      const originalCueCount = project.tracks[0].cues.length;

      const ctx = contextWith('t-1', 0, 50, project);
      const result = copySelection(ctx);

      expect(result.operation.type).toBe('COPY');
      expect(result.operation.sourceCueIds).toContain('c-1');
      expect(project.tracks[0].cues.length).toBe(originalCueCount); // no mutó
      expect(result.project).not.toBe(project);
    });

    it('devuelve sourceCueIds vacío cuando no hay selección', () => {
      const project = makeProject([makeTrack('t-1', 1)]);
      const ctx = contextWith(null, null, null, project);
      const result = copySelection(ctx);
      expect(result.operation.sourceCueIds).toEqual([]);
    });
  });

  describe('cutSelection', () => {
    it('elimina los cues del rango y los registra como sourceCueIds', () => {
      const track = makeTrack('t-1', 1, [makeCue('c-1', 'Cue 1', 0, 25, 't-1')]);
      const project = makeProject([track]);

      const ctx = contextWith('t-1', 0, 50, project);
      const result = cutSelection(ctx);

      expect(result.operation.type).toBe('CUT');
      expect(result.operation.sourceCueIds).toContain('c-1');
      expect(result.project.tracks[0].cues).toHaveLength(0);
      expect(result.historyEntry.canUndo).toBe(true);
    });

    it('no muta el proyecto original', () => {
      const track = makeTrack('t-1', 1, [makeCue('c-1', 'Cue 1', 0, 25, 't-1')]);
      const project = makeProject([track]);
      const ctx = contextWith('t-1', 0, 50, project);
      cutSelection(ctx);
      expect(project.tracks[0].cues.length).toBe(1);
    });
  });

  describe('eraseSelection', () => {
    it('elimina los cues sin copiar al portapapeles', () => {
      const track = makeTrack('t-1', 1, [makeCue('c-1', 'Cue 1', 0, 25, 't-1')]);
      const project = makeProject([track]);

      const ctx = contextWith('t-1', 0, 50, project);
      const result = eraseSelection(ctx);

      expect(result.operation.type).toBe('ERASE');
      expect(result.project.tracks[0].cues).toHaveLength(0);
    });
  });

  describe('discardChanges', () => {
    it('devuelve operación DISCARD sin cambios de cues', () => {
      const project = makeProject([makeTrack('t-1', 1)]);
      const ctx = contextWith('t-1', null, null, project);
      const result = discardChanges(ctx);
      expect(result.operation.type).toBe('DISCARD');
      expect(result.historyEntry.canUndo).toBe(false);
    });
  });

  describe('pasteClipboard', () => {
    it('pega un cue del portapapeles en la posición dada', () => {
      const project = makeProject([makeTrack('t-1', 1)]);
      const ctx = contextWith('t-1', 100, 100, project);
      const slot = { id: 1, cue: makeCue('c-clip', 'Clip', 0, 25, 't-1'), sourceTrack: 1 };

      const result = pasteClipboard(ctx, slot, tp(100));

      expect(result.operation.type).toBe('PASTE');
      const pasted = result.project.tracks[0].cues.find((c) => c.name === 'Clip');
      expect(pasted).toBeDefined();
      expect(pasted!.start.totalFrames).toBe(100);
    });

    it('lanza error si el portapapeles está vacío', () => {
      const project = makeProject([makeTrack('t-1', 1)]);
      const ctx = contextWith('t-1', 100, 100, project);
      expect(() => pasteClipboard(ctx, null, tp(100))).toThrow(/vacío/);
    });
  });

  describe('overlayClipboard', () => {
    it('superpone un cue del portapapeles sin desplazar', () => {
      const project = makeProject([makeTrack('t-1', 1)]);
      const ctx = contextWith('t-1', 100, 100, project);
      const slot = { id: 1, cue: makeCue('c-clip', 'Clip', 0, 25, 't-1'), sourceTrack: 1 };

      const result = overlayClipboard(ctx, slot, tp(100));

      expect(result.operation.type).toBe('OVERLAY');
      const pasted = result.project.tracks[0].cues.find((c) => c.name === 'Clip');
      expect(pasted).toBeDefined();
    });
  });

  describe('insertClipboard', () => {
    it('inserta un cue desplazando el contenido existente', () => {
      const existing = makeCue('c-exist', 'Exist', 100, 125, 't-1');
      const track = makeTrack('t-1', 1, [existing]);
      const project = makeProject([track]);
      const ctx = contextWith('t-1', 100, 100, project);
      const slot = { id: 1, cue: makeCue('c-clip', 'Clip', 0, 25, 't-1'), sourceTrack: 1 };

      const result = insertClipboard(ctx, slot, tp(100));

      expect(result.operation.type).toBe('INSERT');
      const existCue = result.project.tracks[0].cues.find((c) => c.id === 'c-exist');
      // Se desplazó 25 frames
      expect(existCue!.start.totalFrames).toBe(125);
    });
  });

  describe('splitCue', () => {
    it('divide un cue en dos en la posición dada', () => {
      const track = makeTrack('t-1', 1, [makeCue('c-1', 'Cue 1', 0, 50, 't-1')]);
      const project = makeProject([track]);
      const ctx = contextWith('t-1', 0, 50, project);

      const result = splitCue(ctx, 'c-1', tp(25));

      expect(result.operation.type).toBe('SPLIT');
      expect(result.project.tracks[0].cues).toHaveLength(2);
      const left = result.project.tracks[0].cues.find((c) => c.name === 'Cue 1');
      const right = result.project.tracks[0].cues.find((c) => c.name === 'Cue 1 (2)');
      expect(left!.end.totalFrames).toBe(25);
      expect(right!.start.totalFrames).toBe(25);
    });

    it('lanza error si la posición está fuera del rango', () => {
      const track = makeTrack('t-1', 1, [makeCue('c-1', 'Cue 1', 0, 50, 't-1')]);
      const project = makeProject([track]);
      const ctx = contextWith('t-1', 0, 50, project);
      expect(() => splitCue(ctx, 'c-1', tp(60))).toThrow(/fuera del rango/);
    });
  });

  describe('trimCue', () => {
    it('recorta los extremos de un cue', () => {
      const track = makeTrack('t-1', 1, [makeCue('c-1', 'Cue 1', 0, 50, 't-1')]);
      const project = makeProject([track]);
      const ctx = contextWith('t-1', 0, 50, project);

      const result = trimCue(ctx, 'c-1', tp(10), tp(40));

      expect(result.operation.type).toBe('TRIM');
      const cue = result.project.tracks[0].cues.find((c) => c.id === 'c-1');
      expect(cue!.start.totalFrames).toBe(10);
      expect(cue!.end.totalFrames).toBe(40);
      expect(cue!.duration).toBe(30);
    });

    it('lanza error si END <= START', () => {
      const track = makeTrack('t-1', 1, [makeCue('c-1', 'Cue 1', 0, 50, 't-1')]);
      const project = makeProject([track]);
      const ctx = contextWith('t-1', 0, 50, project);
      expect(() => trimCue(ctx, 'c-1', tp(30), tp(20))).toThrow(/END debe ser mayor/);
    });
  });

  describe('historial / undo / redo', () => {
    it('makeHistoryEntry marca canUndo true para operaciones editables', () => {
      const op = {
        id: 'o1',
        type: 'CUT' as const,
        timestamp: 't',
        sourceCueIds: [],
        targetCueId: null,
        parameters: {},
      } as EditOperation;
      const entry = makeHistoryEntry(op);
      expect(entry.canUndo).toBe(true);
    });

    it('makeHistoryEntry marca canUndo false para COPY y DISCARD', () => {
      const copyOp = {
        id: 'o1',
        type: 'COPY' as const,
        timestamp: 't',
        sourceCueIds: [],
        targetCueId: null,
        parameters: {},
      } as EditOperation;
      const discardOp = {
        id: 'o2',
        type: 'DISCARD' as const,
        timestamp: 't',
        sourceCueIds: [],
        targetCueId: null,
        parameters: {},
      } as EditOperation;
      expect(makeHistoryEntry(copyOp).canUndo).toBe(false);
      expect(makeHistoryEntry(discardOp).canUndo).toBe(false);
    });

    it('applyUndo lanza error si no hay operación deshacible', () => {
      const project = makeProject([makeTrack('t-1', 1)]);
      const ctx = contextWith('t-1', null, null, project);
      expect(() => applyUndo(ctx, [])).toThrow(/deshacible/);
    });

    it('applyRedo lanza error si no hay operación rehacible', () => {
      const project = makeProject([makeTrack('t-1', 1)]);
      const ctx = contextWith('t-1', null, null, project);
      expect(() => applyRedo(ctx, [])).toThrow(/rehacible/);
    });
  });
});
