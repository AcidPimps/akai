/**
 * Serialización y versionado de proyectos para el simulador Akai DD8 Plus.
 *
 * Formato: JSON con versionado explícito.
 * Versión actual: 1.0.0
 *
 * Reglas:
 * - Las versiones futuras deben ser retrocompatibles.
 * - Los campos desconocidos se ignoran en la deserialización.
 * - Los campos faltantes usan valores por defecto.
 *
 * Referencia: docs/data-model.md sección 4 "Serialización y versionado"
 */

import type { SerializedProject } from './domain';
import type { TimePosition } from './timecode';

export type { SerializedProject };

export const PROJECT_FORMAT_VERSION = '1.0.0';

/**
 * Valida que un objeto serializado tenga la estructura esperada.
 * Lanza InvalidSerializationError si no es válido.
 */
export function validateSerializedProject(data: unknown): asserts data is SerializedProject {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid serialization: expected an object');
  }

  const obj = data as Record<string, unknown>;

  if (typeof obj['version'] !== 'string') {
    throw new Error('Invalid serialization: missing or invalid "version" field');
  }

  if (!obj['project'] || typeof obj['project'] !== 'object') {
    throw new Error('Invalid serialization: missing or invalid "project" field');
  }

  // Validar campos críticos del proyecto
  const project = obj['project'] as Record<string, unknown>;
  if (typeof project['id'] !== 'string' || project['id'].length === 0) {
    throw new Error('Invalid serialization: project.id must be a non-empty string');
  }
  if (typeof project['name'] !== 'string' || project['name'].length === 0) {
    throw new Error('Invalid serialization: project.name must be a non-empty string');
  }
  if (project['name'].length > 10) {
    throw new Error('Invalid serialization: project.name must be at most 10 characters');
  }
  if (!Array.isArray(project['tracks'])) {
    throw new Error('Invalid serialization: project.tracks must be an array');
  }

  // Validar version
  if (obj['version'] !== PROJECT_FORMAT_VERSION) {
    throw new Error(
      `Unsupported project format version: ${obj['version']}. Expected ${PROJECT_FORMAT_VERSION}.`
    );
  }
}

/**
 * Serializa un proyecto a formato JSON string.
 */
export function serializeProject(data: SerializedProject): string {
  return JSON.stringify(data, null, 2);
}

/**
 * Deserializa un JSON string a SerializedProject.
 * Lanza InvalidSerializationError si el formato es inválido.
 */
export function deserializeProject(json: string): SerializedProject {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch (e) {
    throw new Error(`Invalid serialization: failed to parse JSON: ${(e as Error).message}`);
  }

  validateSerializedProject(parsed);
  return parsed;
}

/**
 * Crea un SerializedProject vacío con valores por defecto.
 */
export function createEmptySerializedProject(): SerializedProject {
  return {
    version: PROJECT_FORMAT_VERSION,
    project: {
      id: '',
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
    },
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
    locatorMemories: [],
    clipboardSlots: [],
    editHistory: [],
  };
}

/**
 * Valida una posición de tiempo serializada.
 */
export function validateTimePosition(tp: unknown): asserts tp is TimePosition {
  if (!tp || typeof tp !== 'object') {
    throw new Error('Invalid time position: expected an object');
  }

  const obj = tp as Record<string, unknown>;
  const requiredFields = ['hours', 'minutes', 'seconds', 'frames', 'subFrames', 'totalFrames'];

  for (const field of requiredFields) {
    if (!(field in obj) || typeof obj[field] !== 'number') {
      throw new Error(`Invalid time position: missing or invalid "${field}" field`);
    }
  }

  const hours = obj['hours'] as number;
  const minutes = obj['minutes'] as number;
  const seconds = obj['seconds'] as number;
  const frames = obj['frames'] as number;
  const subFrames = obj['subFrames'] as number;
  const totalFrames = obj['totalFrames'] as number;

  if (hours < 0 || hours > 23) {
    throw new Error(`Invalid time position: hours must be 0-23, got ${hours}`);
  }
  if (minutes < 0 || minutes > 59) {
    throw new Error(`Invalid time position: minutes must be 0-59, got ${minutes}`);
  }
  if (seconds < 0 || seconds > 59) {
    throw new Error(`Invalid time position: seconds must be 0-59, got ${seconds}`);
  }
  if (frames < 0) {
    throw new Error(`Invalid time position: frames must be >= 0, got ${frames}`);
  }
  if (subFrames < 0) {
    throw new Error(`Invalid time position: subFrames must be >= 0, got ${subFrames}`);
  }
  if (totalFrames < 0) {
    throw new Error(`Invalid time position: totalFrames must be >= 0, got ${totalFrames}`);
  }
}
