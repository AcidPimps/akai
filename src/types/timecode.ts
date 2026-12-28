/**
 * Timecode value objects para el dominio Akai DD8 Plus.
 *
 * Todas las posiciones se representan como enteros (frames/ticks).
 * Nunca se usan floats para posiciones de tiempo.
 *
 * Referencia: Akai DD8 Plus Operator's Manual v2.20, septiembre 1998,
 * Sección TERMINOLOGY (página 5) y DISPLAY (páginas 72-73).
 */

export type TimecodeFormat = '24' | '25' | '29.97' | '30';
export type DropFrame = boolean;
export type SubFrameMode = 'OFF' | 'TENTH_FRAMES' | 'FILM_PERFS' | 'VIDEO_FIELDS';

export interface TimecodeFormatConfig {
  fps: TimecodeFormat;
  dropFrame: DropFrame;
  subFrameMode: SubFrameMode;
}

/**
 * Posición de tiempo en el sistema DD8 Plus.
 * Representada como enteros para evitar problemas de precisión con floats.
 */
export interface TimePosition {
  hours: number; // 0-23
  minutes: number; // 0-59
  seconds: number; // 0-59
  frames: number; // 0-29 (depende del formato)
  subFrames: number; // 0-9, 0-3, o 0-1 según subFrameMode
  totalFrames: number; // Posición absoluta en frames (derivada)
}

/**
 * Crea una posición de tiempo desde componentes individuales.
 * Calcula totalFrames automáticamente según el formato de timecode.
 */
export function createTimePosition(
  hours: number,
  minutes: number,
  seconds: number,
  frames: number,
  subFrames: number,
  config: TimecodeFormatConfig
): TimePosition {
  const framesPerSecond = getFramesPerSecond(config.fps, config.dropFrame);
  const totalFrames = ((hours * 60 + minutes) * 60 + seconds) * framesPerSecond + frames;

  return {
    hours,
    minutes,
    seconds,
    frames,
    subFrames,
    totalFrames,
  };
}

/**
 * Crea una posición de tiempo desde totalFrames.
 */
export function createTimePositionFromTotalFrames(
  totalFrames: number,
  config: TimecodeFormatConfig
): TimePosition {
  const framesPerSecond = getFramesPerSecond(config.fps, config.dropFrame);

  const hours = Math.floor(totalFrames / (framesPerSecond * 3600));
  const remaining = totalFrames % (framesPerSecond * 3600);
  const minutes = Math.floor(remaining / (framesPerSecond * 60));
  const remaining2 = remaining % (framesPerSecond * 60);
  const seconds = Math.floor(remaining2 / framesPerSecond);
  const frames = remaining2 % framesPerSecond;

  return {
    hours,
    minutes,
    seconds,
    frames,
    subFrames: 0,
    totalFrames,
  };
}

/**
 * Obtiene frames por segundo según el formato.
 */
export function getFramesPerSecond(fps: TimecodeFormat, dropFrame: boolean): number {
  switch (fps) {
    case '24':
      return 24;
    case '25':
      return 25;
    case '29.97':
      return dropFrame ? 29.97 : 29.97; // Drop frame usa 29.97 efectivo
    case '30':
      return 30;
    default:
      return 30;
  }
}

/**
 * Suma dos posiciones de tiempo.
 */
export function addTimePositions(
  a: TimePosition,
  b: TimePosition,
  config: TimecodeFormatConfig
): TimePosition {
  return createTimePositionFromTotalFrames(a.totalFrames + b.totalFrames, config);
}

/**
 * Resta dos posiciones de tiempo.
 */
export function subtractTimePositions(
  a: TimePosition,
  b: TimePosition,
  config: TimecodeFormatConfig
): TimePosition {
  const result = a.totalFrames - b.totalFrames;
  if (result < 0) {
    throw new Error(`TimePosition underflow: ${a.totalFrames} - ${b.totalFrames} = ${result}`);
  }
  return createTimePositionFromTotalFrames(result, config);
}

/**
 * Compara dos posiciones de tiempo.
 * Returns -1 if a < b, 0 if a === b, 1 if a > b.
 */
export function compareTimePositions(a: TimePosition, b: TimePosition): number {
  if (a.totalFrames < b.totalFrames) return -1;
  if (a.totalFrames > b.totalFrames) return 1;
  return 0;
}

/**
 * Formatea una posición de tiempo como string HH:MM:SS:FF.
 */
export function formatTimePosition(tp: TimePosition): string {
  const h = tp.hours.toString().padStart(2, '0');
  const m = tp.minutes.toString().padStart(2, '0');
  const s = tp.seconds.toString().padStart(2, '0');
  const f = tp.frames.toString().padStart(2, '0');
  return `${h}:${m}:${s}:${f}`;
}

/**
 * Parsea un string HH:MM:SS:FF a TimePosition.
 */
export function parseTimePosition(str: string, config: TimecodeFormatConfig): TimePosition {
  const match = str.match(/^(\d{2}):(\d{2}):(\d{2}):(\d{2})$/);
  if (!match) {
    throw new Error(`Invalid timecode format: ${str}. Expected HH:MM:SS:FF`);
  }

  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const seconds = parseInt(match[3], 10);
  const frames = parseInt(match[4], 10);

  const framesPerSecond = getFramesPerSecond(config.fps, config.dropFrame);
  if (frames >= framesPerSecond) {
    throw new Error(`Frames ${frames} exceeds max ${framesPerSecond - 1} for ${config.fps} fps`);
  }

  return createTimePosition(hours, minutes, seconds, frames, 0, config);
}

/**
 * Configuración por defecto de timecode (25 fps, non-drop, 10th frames).
 */
export const DEFAULT_TIMECODE_CONFIG: TimecodeFormatConfig = {
  fps: '25',
  dropFrame: false,
  subFrameMode: 'TENTH_FRAMES',
};
