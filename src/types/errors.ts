/**
 * Errores de dominio tipados para el simulador Akai DD8 Plus + DL1500.
 *
 * Todos los errores extienden Error e incluyen un código de error
 * para identificación programática.
 *
 * Referencia: docs/data-model.md sección 4 "Errores de dominio"
 */

export class DomainError extends Error {
  readonly code: string;
  readonly details?: Record<string, unknown>;

  constructor(code: string, message: string, details?: Record<string, unknown>) {
    super(message);
    this.name = 'DomainError';
    this.code = code;
    this.details = details;
  }
}

/**
 * Posición de tiempo inválida (frames fuera de rango, etc.)
 */
export class InvalidTimecodeError extends DomainError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('INVALID_TIMECODE', message, details);
    this.name = 'InvalidTimecodeError';
  }
}

/**
 * Número de pista fuera de rango (debe ser 1-8)
 */
export class InvalidTrackNumberError extends DomainError {
  constructor(trackNumber: number, details?: Record<string, unknown>) {
    super(
      'INVALID_TRACK_NUMBER',
      `Número de pista inválido: ${trackNumber}. Debe estar entre 1 y 8.`,
      { trackNumber, ...details }
    );
    this.name = 'InvalidTrackNumberError';
  }
}

/**
 * Número de memoria de autolocator fuera de rango (debe ser 0-99)
 */
export class InvalidLocatorMemoryError extends DomainError {
  constructor(memoryId: number, details?: Record<string, unknown>) {
    super(
      'INVALID_LOCATOR_MEMORY',
      `Número de memoria inválido: ${memoryId}. Debe estar entre 0 y 99.`,
      { memoryId, ...details }
    );
    this.name = 'InvalidLocatorMemoryError';
  }
}

/**
 * Número de slot de portapapeles fuera de rango (debe ser 1-10)
 */
export class InvalidClipboardSlotError extends DomainError {
  constructor(slotId: number, details?: Record<string, unknown>) {
    super(
      'INVALID_CLIPBOARD_SLOT',
      `Número de slot inválido: ${slotId}. Debe estar entre 1 y 10.`,
      { slotId, ...details }
    );
    this.name = 'InvalidClipboardSlotError';
  }
}

/**
 * Cues se solapan en la misma pista
 */
export class CueOverlapError extends DomainError {
  constructor(cueId1: string, cueId2: string, trackId: string, details?: Record<string, unknown>) {
    super('CUE_OVERLAP', `Los cues ${cueId1} y ${cueId2} se solapan en la pista ${trackId}.`, {
      cueId1,
      cueId2,
      trackId,
      ...details,
    });
    this.name = 'CueOverlapError';
  }
}

/**
 * Nombre de proyecto inválido (vacío o más de 10 caracteres)
 */
export class InvalidProjectNameError extends DomainError {
  constructor(name: string, details?: Record<string, unknown>) {
    super(
      'INVALID_PROJECT_NAME',
      `Nombre de proyecto inválido: "${name}". Debe tener entre 1 y 10 caracteres.`,
      { name, ...details }
    );
    this.name = 'InvalidProjectNameError';
  }
}

/**
 * Disco protegido contra escritura
 */
export class DiskWriteProtectedError extends DomainError {
  constructor(details?: Record<string, unknown>) {
    super('DISK_WRITE_PROTECTED', 'El disco está protegido contra escritura.', details);
    this.name = 'DiskWriteProtectedError';
  }
}

/**
 * Espacio insuficiente en disco
 */
export class OutOfDiskSpaceError extends DomainError {
  constructor(requiredMB: number, availableMB: number, details?: Record<string, unknown>) {
    super(
      'OUT_OF_DISK_SPACE',
      `Espacio insuficiente en disco: se requieren ${requiredMB} MB, disponibles ${availableMB} MB.`,
      { requiredMB, availableMB, ...details }
    );
    this.name = 'OutOfDiskSpaceError';
  }
}

/**
 * Error al serializar o deserializar un proyecto
 */
export class InvalidSerializationError extends DomainError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('INVALID_SERIALIZATION', message, details);
    this.name = 'InvalidSerializationError';
  }
}

/**
 * Versión de proyecto no soportada
 */
export class UnsupportedVersionError extends DomainError {
  constructor(version: string, details?: Record<string, unknown>) {
    super('UNSUPPORTED_VERSION', `Versión de proyecto no soportada: ${version}.`, {
      version,
      ...details,
    });
    this.name = 'UnsupportedVersionError';
  }
}

/**
 * Tipo de error de dominio para discriminación en unions
 */
export type DomainErrorType =
  | InvalidTimecodeError
  | InvalidTrackNumberError
  | InvalidLocatorMemoryError
  | InvalidClipboardSlotError
  | CueOverlapError
  | InvalidProjectNameError
  | DiskWriteProtectedError
  | OutOfDiskSpaceError
  | InvalidSerializationError
  | UnsupportedVersionError;

/**
 * Verifica si un error es un DomainError
 */
export function isDomainError(error: unknown): error is DomainError {
  return error instanceof DomainError;
}

/**
 * Extrae el código de error de un error desconocido
 */
export function getErrorCode(error: unknown): string | null {
  if (isDomainError(error)) {
    return error.code;
  }
  if (error instanceof Error) {
    return error.name;
  }
  return null;
}
