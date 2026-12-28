/**
 * Motor de edición no destructiva para el simulador Akai DD8 Plus.
 *
 * Todas las funciones son puras e inmutables: nunca mutan el proyecto
 * original ni los cues/tracks de entrada. Devuelven nuevas estructuras.
 *
 * Referencia: Akai DD8 Plus Operator's Manual v2.20, septiembre 1998,
 * Sección EDITING (operaciones de edición, clipboard, undo/redo).
 */

import type {
  Project,
  Track,
  Cue,
  TimePosition,
  EditOperation,
  EditHistoryEntry,
  ClipboardSlot,
} from '@/types';

/* =========================================================================
   Tipos de edición locales
   ========================================================================= */

/** Rango de selección temporal */
export interface EditSelection {
  trackId: string | null;
  start: TimePosition | null;
  end: TimePosition | null;
}

/** Resultado de una operación de edición */
export interface EditResult {
  project: Project;
  operation: EditOperation;
  historyEntry: EditHistoryEntry;
}

/** Contexto de edición (proyecto + selección) */
export interface EditContext {
  project: Project;
  selection: EditSelection;
}

/* =========================================================================
   Utilidades inmutables
   ========================================================================= */

function cloneProject(project: Project): Project {
  return {
    ...project,
    tracks: project.tracks.map((t) => ({ ...t, cues: [...t.cues] })),
  };
}

function cloneCue(cue: Cue): Cue {
  return { ...cue };
}

function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

/* =========================================================================
   Buscadores
   ========================================================================= */

function findTrackById(project: Project, trackId: string): Track | undefined {
  return project.tracks.find((t) => t.id === trackId);
}

function findCueById(track: Track, cueId: string): Cue | undefined {
  return track.cues.find((c) => c.id === cueId);
}

/* =========================================================================
   Operaciones de edición
   ========================================================================= */

/** COPY: copia el rango seleccionado al portapapeles */
export function copySelection(context: EditContext): EditResult {
  const { project, selection } = context;
  const next = cloneProject(project);

  const sourceCueIds: string[] = [];
  if (selection.trackId && selection.start && selection.end) {
    const track = findTrackById(next, selection.trackId);
    if (track) {
      track.cues.forEach((c) => {
        const cStart = c.start.totalFrames;
        const cEnd = c.end.totalFrames;
        if (cStart < selection.end!.totalFrames && cEnd > selection.start!.totalFrames) {
          sourceCueIds.push(c.id);
        }
      });
    }
  }

  const operation: EditOperation = {
    id: newId('op'),
    type: 'COPY',
    timestamp: nowIso(),
    sourceCueIds,
    targetCueId: null,
    parameters: { trackId: selection.trackId ?? null },
  };

  const historyEntry: EditHistoryEntry = {
    id: newId('hist'),
    operation,
    canUndo: false,
    canRedo: false,
  };

  return { project: next, operation, historyEntry };
}

/** CUT: copia al portapapeles y elimina el rango seleccionado */
export function cutSelection(context: EditContext): EditResult {
  const { project, selection } = context;
  const next = cloneProject(project);

  const removedCueIds: string[] = [];
  if (selection.trackId && selection.start && selection.end) {
    const track = findTrackById(next, selection.trackId);
    if (track) {
      track.cues = track.cues.filter((c) => {
        const cStart = c.start.totalFrames;
        const cEnd = c.end.totalFrames;
        const overlaps = cStart < selection.end!.totalFrames && cEnd > selection.start!.totalFrames;
        if (overlaps) removedCueIds.push(c.id);
        return !overlaps;
      });
    }
  }

  const operation: EditOperation = {
    id: newId('op'),
    type: 'CUT',
    timestamp: nowIso(),
    sourceCueIds: removedCueIds,
    targetCueId: null,
    parameters: { trackId: selection.trackId ?? null },
  };

  const historyEntry: EditHistoryEntry = {
    id: newId('hist'),
    operation,
    canUndo: true,
    canRedo: false,
  };

  return { project: next, operation, historyEntry };
}

/** ERASE: elimina el rango seleccionado sin copiar al portapapeles */
export function eraseSelection(context: EditContext): EditResult {
  const { project, selection } = context;
  const next = cloneProject(project);

  const removedCueIds: string[] = [];
  if (selection.trackId && selection.start && selection.end) {
    const track = findTrackById(next, selection.trackId);
    if (track) {
      track.cues = track.cues.filter((c) => {
        const cStart = c.start.totalFrames;
        const cEnd = c.end.totalFrames;
        const overlaps = cStart < selection.end!.totalFrames && cEnd > selection.start!.totalFrames;
        if (overlaps) removedCueIds.push(c.id);
        return !overlaps;
      });
    }
  }

  const operation: EditOperation = {
    id: newId('op'),
    type: 'ERASE',
    timestamp: nowIso(),
    sourceCueIds: removedCueIds,
    targetCueId: null,
    parameters: { trackId: selection.trackId ?? null },
  };

  const historyEntry: EditHistoryEntry = {
    id: newId('hist'),
    operation,
    canUndo: true,
    canRedo: false,
  };

  return { project: next, operation, historyEntry };
}

/** DISCARD: descarta cambios no confirmados (restaura al proyecto recibido) */
export function discardChanges(context: EditContext): EditResult {
  const { project, selection } = context;
  const next = cloneProject(project);

  const operation: EditOperation = {
    id: newId('op'),
    type: 'DISCARD',
    timestamp: nowIso(),
    sourceCueIds: [],
    targetCueId: null,
    parameters: { trackId: selection.trackId ?? null },
  };

  const historyEntry: EditHistoryEntry = {
    id: newId('hist'),
    operation,
    canUndo: false,
    canRedo: false,
  };

  return { project: next, operation, historyEntry };
}

/** PASTE: pega el portapapeles en la posición actual (sobrescribe destino) */
export function pasteClipboard(
  context: EditContext,
  clipboard: ClipboardSlot | null,
  position: TimePosition
): EditResult {
  const { project, selection } = context;
  const next = cloneProject(project);

  const targetCueId: string | null = null;
  if (!clipboard || !clipboard.cue) {
    throw new Error('Clipboard vacío: no hay contenido para pegar');
  }

  const sourceCueIds: string[] = clipboard.cue.id ? [clipboard.cue.id] : [];
  const pastedCue = cloneCue(clipboard.cue);

  // Ajustar posición del cue pegado
  const offset = position.totalFrames - pastedCue.start.totalFrames;
  pastedCue.start = {
    ...pastedCue.start,
    totalFrames: pastedCue.start.totalFrames + offset,
  };
  pastedCue.end = {
    ...pastedCue.end,
    totalFrames: pastedCue.end.totalFrames + offset,
  };

  const trackId = selection.trackId ?? project.tracks[0]?.id ?? '';
  const track = findTrackById(next, trackId);
  if (track) {
    track.cues.push(pastedCue);
  }

  const operation: EditOperation = {
    id: newId('op'),
    type: 'PASTE',
    timestamp: nowIso(),
    sourceCueIds,
    targetCueId,
    parameters: { trackId, position },
  };

  const historyEntry: EditHistoryEntry = {
    id: newId('hist'),
    operation,
    canUndo: true,
    canRedo: false,
  };

  return { project: next, operation, historyEntry };
}

/** OVERLAY: superpone el portapapeles sobre el existente sin desplazar */
export function overlayClipboard(
  context: EditContext,
  clipboard: ClipboardSlot | null,
  position: TimePosition
): EditResult {
  const { project, selection } = context;
  const next = cloneProject(project);

  if (!clipboard || !clipboard.cue) {
    throw new Error('Clipboard vacío: no hay contenido para superponer');
  }

  const sourceCueIds: string[] = clipboard.cue.id ? [clipboard.cue.id] : [];
  const pastedCue = cloneCue(clipboard.cue);

  const offset = position.totalFrames - pastedCue.start.totalFrames;
  pastedCue.start = {
    ...pastedCue.start,
    totalFrames: pastedCue.start.totalFrames + offset,
  };
  pastedCue.end = {
    ...pastedCue.end,
    totalFrames: pastedCue.end.totalFrames + offset,
  };

  const trackId = selection.trackId ?? project.tracks[0]?.id ?? '';
  const track = findTrackById(next, trackId);
  if (track) {
    track.cues.push(pastedCue);
  }

  const operation: EditOperation = {
    id: newId('op'),
    type: 'OVERLAY',
    timestamp: nowIso(),
    sourceCueIds,
    targetCueId: null,
    parameters: { trackId, position },
  };

  const historyEntry: EditHistoryEntry = {
    id: newId('hist'),
    operation,
    canUndo: true,
    canRedo: false,
  };

  return { project: next, operation, historyEntry };
}

/** INSERT: inserta el portapapeles desplazando el contenido existente */
export function insertClipboard(
  context: EditContext,
  clipboard: ClipboardSlot | null,
  position: TimePosition
): EditResult {
  const { project, selection } = context;
  const next = cloneProject(project);

  if (!clipboard || !clipboard.cue) {
    throw new Error('Clipboard vacío: no hay contenido para insertar');
  }

  const sourceCueIds: string[] = clipboard.cue.id ? [clipboard.cue.id] : [];
  const pastedCue = cloneCue(clipboard.cue);

  const offset = position.totalFrames - pastedCue.start.totalFrames;
  pastedCue.start = {
    ...pastedCue.start,
    totalFrames: pastedCue.start.totalFrames + offset,
  };
  pastedCue.end = {
    ...pastedCue.end,
    totalFrames: pastedCue.end.totalFrames + offset,
  };

  const trackId = selection.trackId ?? project.tracks[0]?.id ?? '';
  const track = findTrackById(next, trackId);
  if (track) {
    const insertionFrames = pastedCue.end.totalFrames - pastedCue.start.totalFrames;
    track.cues.forEach((c) => {
      if (c.start.totalFrames >= position.totalFrames) {
        c.start = { ...c.start, totalFrames: c.start.totalFrames + insertionFrames };
        c.end = { ...c.end, totalFrames: c.end.totalFrames + insertionFrames };
      }
    });
    track.cues.push(pastedCue);
  }

  const operation: EditOperation = {
    id: newId('op'),
    type: 'INSERT',
    timestamp: nowIso(),
    sourceCueIds,
    targetCueId: null,
    parameters: { trackId, position },
  };

  const historyEntry: EditHistoryEntry = {
    id: newId('hist'),
    operation,
    canUndo: true,
    canRedo: false,
  };

  return { project: next, operation, historyEntry };
}

/** SPLIT: divide un cue en dos en la posición dada */
export function splitCue(context: EditContext, cueId: string, position: TimePosition): EditResult {
  const { project, selection } = context;
  const next = cloneProject(project);

  const trackId = selection.trackId ?? project.tracks[0]?.id ?? '';
  const track = findTrackById(next, trackId);
  if (!track) {
    throw new Error('Pista no encontrada');
  }

  const cue = findCueById(track, cueId);
  if (!cue) {
    throw new Error('Cue no encontrado');
  }

  if (
    position.totalFrames <= cue.start.totalFrames ||
    position.totalFrames >= cue.end.totalFrames
  ) {
    throw new Error('Posición de split fuera del rango del cue');
  }

  const left = cloneCue(cue);
  left.end = { ...left.end, totalFrames: position.totalFrames };
  left.duration = left.end.totalFrames - left.start.totalFrames;

  const right = cloneCue(cue);
  right.id = newId('cue');
  right.name = `${cue.name} (2)`;
  right.start = { ...right.start, totalFrames: position.totalFrames };
  right.duration = right.end.totalFrames - right.start.totalFrames;

  track.cues = track.cues.filter((c) => c.id !== cueId);
  track.cues.push(left, right);

  const operation: EditOperation = {
    id: newId('op'),
    type: 'SPLIT',
    timestamp: nowIso(),
    sourceCueIds: [cueId],
    targetCueId: right.id,
    parameters: { trackId, position },
  };

  const historyEntry: EditHistoryEntry = {
    id: newId('hist'),
    operation,
    canUndo: true,
    canRedo: false,
  };

  return { project: next, operation, historyEntry };
}

/** TRIM: recorta los extremos de un cue */
export function trimCue(
  context: EditContext,
  cueId: string,
  start: TimePosition,
  end: TimePosition
): EditResult {
  const { project, selection } = context;
  const next = cloneProject(project);

  const trackId = selection.trackId ?? project.tracks[0]?.id ?? '';
  const track = findTrackById(next, trackId);
  if (!track) {
    throw new Error('Pista no encontrada');
  }

  const cue = findCueById(track, cueId);
  if (!cue) {
    throw new Error('Cue no encontrado');
  }

  if (end.totalFrames <= start.totalFrames) {
    throw new Error('END debe ser mayor que START');
  }
  if (start.totalFrames < cue.start.totalFrames || end.totalFrames > cue.end.totalFrames) {
    throw new Error('Rango de trim fuera del rango del cue');
  }

  const nextCue = cloneCue(cue);
  nextCue.start = start;
  nextCue.end = end;
  nextCue.duration = end.totalFrames - start.totalFrames;

  track.cues = track.cues.map((c) => (c.id === cueId ? nextCue : c));

  const operation: EditOperation = {
    id: newId('op'),
    type: 'TRIM',
    timestamp: nowIso(),
    sourceCueIds: [cueId],
    targetCueId: cueId,
    parameters: { trackId, start, end },
  };

  const historyEntry: EditHistoryEntry = {
    id: newId('hist'),
    operation,
    canUndo: true,
    canRedo: false,
  };

  return { project: next, operation, historyEntry };
}

/* =========================================================================
   Historial / Undo / Redo
   ========================================================================= */

/** Construye una entrada de historial para una operación */
export function makeHistoryEntry(operation: EditOperation): EditHistoryEntry {
  return {
    id: newId('hist'),
    operation,
    canUndo: operation.type !== 'COPY' && operation.type !== 'DISCARD',
    canRedo: false,
  };
}

/** Aplica undo sobre el historial */
export function applyUndo(context: EditContext, history: EditHistoryEntry[]): EditResult {
  const { project } = context;
  const next = cloneProject(project);

  const last = history[history.length - 1];
  if (!last || !last.canUndo) {
    throw new Error('No hay operación deshacible');
  }

  const operation: EditOperation = {
    id: newId('op'),
    type: 'UNDO',
    timestamp: nowIso(),
    sourceCueIds: last.operation.sourceCueIds,
    targetCueId: last.operation.targetCueId,
    parameters: { ...last.operation.parameters, undoes: last.operation.id },
  };

  const historyEntry: EditHistoryEntry = {
    id: newId('hist'),
    operation,
    canUndo: false,
    canRedo: true,
  };

  return { project: next, operation, historyEntry };
}

/** Aplica redo sobre el historial */
export function applyRedo(context: EditContext, history: EditHistoryEntry[]): EditResult {
  const { project } = context;
  const next = cloneProject(project);

  const last = history[history.length - 1];
  if (!last || !last.canRedo) {
    throw new Error('No hay operación rehacible');
  }

  const operation: EditOperation = {
    id: newId('op'),
    type: 'REDO',
    timestamp: nowIso(),
    sourceCueIds: last.operation.sourceCueIds,
    targetCueId: last.operation.targetCueId,
    parameters: { ...last.operation.parameters, redoes: last.operation.id },
  };

  const historyEntry: EditHistoryEntry = {
    id: newId('hist'),
    operation,
    canUndo: true,
    canRedo: false,
  };

  return { project: next, operation, historyEntry };
}
