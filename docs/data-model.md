# Data Model — Modelo de Dominio Akai DD8 Plus + DL1500

**Fuente:** Akai DD8 Plus Operator's Manual, versión 2.20, septiembre de 1998  
**Estado:** Fase 3 — Modelo de dominio y reglas de negocio  
**Regla:** Sin dependencias de UI. Sin comportamiento de hardware inventado.

---

## 1. Visión general

El modelo de dominio representa la lógica de negocio del simulador Akai DD8 Plus + DL1500. Es independiente de la UI y no contiene conocimiento de comunicación física.

Todas las posiciones de tiempo se representan como **enteros (ticks/frames)**. Nunca se usan floats para posiciones de tiempo.

---

## 2. Entidades del dominio

### 2.1 TimePosition

Representa una posición de tiempo en el sistema.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| hours | number | Horas (0-23) |
| minutes | number | Minutos (0-59) |
| seconds | number | Segundos (0-59) |
| frames | number | Frames (0-29, depende del formato) |
| subFrames | number | Sub-frames (0-9, 0-3, o 0-1 según configuración) |
| totalFrames | number | Posición absoluta en frames (cálculo derivado) |

**Invariantes:**
- `totalFrames` debe ser consistente con hours, minutes, seconds, frames según el timecode format activo
- `subFrames` debe estar en el rango válido para el sub-frame mode activo

### 2.2 TimecodeFormat

Define el formato de timecode utilizado.

| Campo | Tipo | Valores válidos |
|-------|------|-----------------|
| fps | number | 24, 25, 29.97, 30 |
| dropFrame | boolean | true para drop frame, false para non-drop |
| subFrameMode | SubFrameMode | OFF, TENTH_FRAMES, FILM_PERFS, VIDEO_FIELDS |

**SubFrameMode:**
- `OFF`: sin sub-frames
- `TENTH_FRAMES`: 10 sub-frames por frame
- `FILM_PERFS`: 4 perforaciones por frame
- `VIDEO_FIELDS`: 2 campos por frame

### 2.3 Project

Representa un proyecto DD8 Plus. Contiene todas las grabaciones (cues), posicionadas en el timecode.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | string | Identificador único del proyecto |
| name | string | Nombre del proyecto (máx. 10 caracteres) |
| tracks | Track[] | Pistas del proyecto (máx. 8 pistas físicas) |
| createdAt | string | Fecha/hora de creación (ISO 8601) |
| updatedAt | string | Fecha/hora de última modificación |
| timecodeFormat | TimecodeFormat | Formato de timecode del proyecto |
| diskFormat | DiskFormat | Formato de disco (DD-PLUS, MACINTOSH) |
| systemSettings | SystemSettings | Configuración del sistema guardada con el proyecto |

**Invariantes:**
- `name` no puede estar vacío
- `tracks` no puede tener más de 8 entradas
- `id` debe ser único

### 2.4 Track

Representa una pista física del DD8 Plus (1-8).

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | string | Identificador único de la pista |
| number | number | Número de pista (1-8) |
| name | string | Nombre de la pista |
| cues | Cue[] | Cues asignados a esta pista |
| muted | boolean | Estado de mute |
| armed | boolean | Estado de armado para grabación |
| level | number | Nivel de fader (0-100) |
| pan | number | Pan (-100 a 100) |

**Invariantes:**
- `number` debe estar entre 1 y 8
- `level` debe estar entre 0 y 100
- `pan` debe estar entre -100 y 100

### 2.5 VirtualTrack

Representa una pista virtual (para proyectos importados de DD1500/DR16 con más de 8 pistas).

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | string | Identificador único |
| number | number | Número de pista virtual |
| trackMapping | TrackMapping | Mapeo a pista física |

### 2.6 TrackMapping

Mapeo entre pistas virtuales y pistas físicas.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| virtualTrack | number | Número de pista virtual |
| physicalTrack | number | Número de pista física (1-8) |

### 2.7 Cue

Representa un bloque de audio (cue) en una pista.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | string | Identificador único del cue |
| name | string | Nombre del cue |
| start | TimePosition | Posición de inicio (IN point) |
| end | TimePosition | Posición de fin (OUT point) |
| trackId | string | ID de la pista a la que pertenece |
| duration | number | Duración en frames (derivada: end - start) |

**Invariantes:**
- `end` debe ser mayor que `start`
- `duration` = `end.totalFrames - start.totalFrames`
- `trackId` debe referenciar una pista existente

### 2.8 Marker

Marcador de posición (IN, OUT, MARK, SYNC).

| Campo | Tipo | Descripción |
|-------|------|-------------|
| type | MarkerType | IN, OUT, MARK, SYNC |
| position | TimePosition | Posición del marcador |
| name | string | Nombre opcional del marcador |

**MarkerType:** `IN` | `OUT` | `MARK` | `SYNC`

### 2.9 LocatorMemory

Memoria de autolocator (00-99).

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | number | Número de memoria (0-99) |
| timecode | TimePosition | Posición almacenada |
| name | string | Nombre opcional de la memoria |

**Invariantes:**
- `id` debe estar entre 0 y 99

### 2.10 ClipboardSlot

Slot de portapapeles para operaciones de edición.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | number | Número de slot (1-10) |
| cue | Cue \| null | Contenido del slot (null si vacío) |
| sourceTrack | number | Pista de origen del contenido |

**Invariantes:**
- `id` debe estar entre 1 y 10

### 2.11 Library

Biblioteca de clips para almacenamiento conveniente de grupos de cues.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | string | Identificador único de la biblioteca |
| name | string | Nombre de la biblioteca |
| clips | LibraryClip[] | Clips almacenados |

### 2.12 LibraryClip

Clip dentro de una biblioteca.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | string | Identificador único del clip |
| name | string | Nombre del clip |
| cue | Cue | Datos del cue |
| duration | number | Duración en frames |

### 2.13 EditOperation

Operación de edición no destructiva.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | string | Identificador único de la operación |
| type | EditOperationType | Tipo de operación |
| timestamp | string | Fecha/hora de la operación (ISO 8601) |
| sourceCueIds | string[] | IDs de cues de origen |
| targetCueId | string \| null | ID de cue resultante (si aplica) |
| parameters | Record<string, any> | Parámetros específicos de la operación |

**EditOperationType:** `COPY` | `CUT` | `ERASE` | `DISCARD` | `PASTE` | `OVERLAY` | `INSERT` | `SPLIT` | `TRIM` | `UNDO` | `REDO`

**Semántica de operaciones:**
- `COPY`: Copia el contenido del rango seleccionado al portapapeles
- `CUT`: Copia y elimina el contenido del rango seleccionado
- `ERASE`: Elimina el contenido del rango seleccionado sin copiar
- `DISCARD`: Descarta cambios no confirmados
- `PASTE`: Pega el contenido del portapapeles en la posición actual
- `OVERLAY`: Superpone el contenido del portapapeles sobre el existente
- `INSERT`: Inserta el contenido del portapapeles desplazando el existente
- `SPLIT`: Divide un cue en dos en la posición actual
- `TRIM`: Recorta los extremos de un cue
- `UNDO`: Deshace la última operación
- `REDO`: Rehace la última operación deshecha

### 2.14 EditHistoryEntry

Entrada del historial de edición.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | string | Identificador único |
| operation | EditOperation | Operación realizada |
| canUndo | boolean | Si se puede deshacer |
| canRedo | boolean | Si se puede rehacer |

### 2.15 MixerChannel

Canal del mezclador.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | string | Identificador único |
| trackId | string | ID de pista asociada |
| fader | number | Nivel de fader (0-100) |
| pan | number | Pan (-100 a 100) |
| mute | boolean | Estado de mute |
| solo | boolean | Estado de solo |
| output | OutputAssignment | Asignación de salida |

**Invariantes:**
- `fader` debe estar entre 0 y 100
- `pan` debe estar entre -100 y 100

### 2.16 OutputAssignment

Asignación de salida de audio.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| type | OutputType | A, B, AB |

**OutputType:** `A` | `B` | `AB`

### 2.17 RecordingState

Estado de grabación.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| isRecording | boolean | Si está grabando |
| isArmed | boolean | Si hay pistas armadas |
| armedTracks | number[] | IDs de pistas armadas |
| recordMode | RecordMode | Modo de grabación |
| punchMode | PunchMode | Modo de punch |
| inputSource | InputSource | Fuente de entrada |

**RecordMode:** `NORMAL` | `DESTRUCTIVE`  
**PunchMode:** `NORMAL` | `TRACK_KEYS` | `PRIMED`  
**InputSource:** `ANALOG` | `DIGITAL`

### 2.18 TransportState

Estado del transporte.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| mode | TransportMode | Modo actual |
| position | TimePosition | Posición actual (NOW TIME) |
| speed | number | Velocidad de reproducción (1.0 = normal) |
| isChasing | boolean | Si está sincronizando con timecode externo |
| isLocked | boolean | Si está bloqueado (LOCK) |

**TransportMode:** `STOPPED` | `PLAYING` | `RECORDING` | `REWINDING` | `FAST_FORWARDING` | `JOGGING` | `SPOOLING`

### 2.19 SystemSettings

Configuración del sistema.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| sampleRate | number | 32000, 44100, 48000, 88200, 96000 |
| digitalSync | DigitalSync | Fuente de sincronización digital |
| emphasis | boolean | Enfasis en salidas digitales |
| autoDigitalInput | boolean | Cambio automático a entrada digital |
| crossFadeTime | number | Tiempo de crossfade en grabación (0-80ms) |
| recordMonitor | RecordMonitorMode | Modo de monitorización |
| recordPunchMode | PunchMode | Modo de punch |
| jogResolution | JogResolution | Resolución del jog wheel |
| maxJogSpeed | number | Velocidad máxima de jog (1-5x) |
| maxSpoolSpeed | number | Velocidad máxima de spool (1-5x) |
| meterMode | MeterMode | Modo de medidores (NORMAL, HOLD) |
| lcdContrast | number | Contraste de LCD (0-100) |

**DigitalSync:** `INTERNAL_CLOCK` | `DIGITAL_INPUT` | `PAL_SECAM_VIDEO` | `NTSC_29_97_VIDEO` | `NTSC_30_VIDEO` | `WORDCLOCK`  
**RecordMonitorMode:** `RECORD_AND_STOP` | `RECORD_ONLY`  
**JogResolution:** `NORMAL` | `FINE`  
**MeterMode:** `NORMAL` | `HOLD`

### 2.20 DeviceStatus

Estado del dispositivo.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| writeProtected | boolean | Si el disco está protegido contra escritura |
| diskActivity | boolean | Si hay actividad de disco |
| wordClockReceived | boolean | Si se recibe wordclock externo |
| timecodeReceived | boolean | Si se recibe timecode externo |
| diskFormat | DiskFormat | Formato del disco insertado |
| freeSpaceMB | number | Espacio libre en MB |

**DiskFormat:** `DD_PLUS` | `MACINTOSH` | `EXTENDED` | `NORMAL` | `UNFORMATTED` | `UNKNOWN`

### 2.21 Macro

Macro configurable del RC15 o teclas de función.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | string | Identificador único |
| name | string | Nombre de la macro |
| commands | MacroCommand[] | Secuencia de comandos |

### 2.22 MacroCommand

Comando individual de una macro.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| type | MacroCommandType | Tipo de comando |
| parameter | string \| null | Parámetro opcional |

**MacroCommandType:** `PLAY` | `STOP` | `RECORD` | `REWIND` | `FAST_FORWARD` | `STORE_IN` | `STORE_OUT` | `STORE_MARK` | `SYNC_TOGGLE` | `REHEARSE_TOGGLE` | `AUTO_PUNCH_TOGGLE` | `REC_TRACK_1` … `REC_TRACK_8` | `BPH_RCV_RESYNC` | `BPH_GEN_RESYNC`

### 2.23 GroupPreset

Preajuste de grupo de pistas.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | string | Identificador único |
| name | string | Nombre del grupo |
| trackIds | string[] | IDs de pistas incluidas |

### 2.24 SyncStatus

Estado visual de sincronía (sin hardware).

| Campo | Tipo | Descripción |
|-------|------|-------------|
| clockSource | SyncClockSource | Fuente de sincronía seleccionada |
| wordClockConnected | boolean | Word clock simulado conectado |
| externalTimecodeConnected | boolean | Timecode externo simulado conectado |
| timecodeReceiveEnabled | boolean | Recepción de timecode activada |
| timecodeTransmitEnabled | boolean | Transmisión de timecode activada |
| lockState | SyncLockState | LOCKED, UNLOCKED, NO_LOCK |
| offsetFrames | number | Desfase simulado en frames |
| signalLoss | boolean | Pérdida de señal simulada |
| flywheelState | FlywheelState | STOPPED, SPINNING, UNKNOWN |
| lastEvent | string \| null | Último evento de sincronía |

**SyncClockSource:** `INTERNAL_CLOCK` | `WORD_CLOCK` | `EXTERNAL_TIMECODE` | `DIGITAL_INPUT`  
**SyncLockState:** `LOCKED` | `UNLOCKED` | `NO_LOCK`  
**FlywheelState:** `STOPPED` | `SPINNING` | `UNKNOWN`

### 2.25 DiagnosticEvent

Evento simulado del diagnóstico.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | string | Identificador único |
| timestamp | string | Fecha/hora (ISO 8601) |
| level | DiagnosticLevel | INFO, WARN, ERROR |
| source | string | Origen del evento |
| message | string | Mensaje |
| simulated | boolean | Siempre true en modo simulador |

**DiagnosticLevel:** `INFO` | `WARN` | `ERROR`

---

## 3. Errores de dominio

| Error | Descripción |
|-------|-------------|
| `InvalidTimecodeError` | Posición de tiempo inválida |
| `InvalidTrackNumberError` | Número de pista fuera de rango (1-8) |
| `InvalidLocatorMemoryError` | Número de memoria fuera de rango (0-99) |
| `InvalidClipboardSlotError` | Número de slot fuera de rango (1-10) |
| `CueOverlapError` | Cues se solapan en la misma pista |
| `InvalidProjectNameError` | Nombre de proyecto inválido |
| `DiskWriteProtectedError` | Disco protegido contra escritura |
| `OutOfDiskSpaceError` | Espacio insuficiente en disco |
| `InvalidSerializationError` | Error al serializar/deserializar |
| `UnsupportedVersionError` | Versión de proyecto no soportada |

---

## 4. Serialización y versionado

### 4.1 Formato de proyecto

Los proyectos se serializan en JSON con versionado.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| version | string | Versión del formato (ej. "1.1.0") |
| project | Project | Datos del proyecto |
| systemSettings | SystemSettings | Configuración del sistema |
| locatorMemories | LocatorMemory[] | Memorias de autolocator |
| clipboardSlots | ClipboardSlot[] | Slots de portapapeles |
| editHistory | EditHistoryEntry[] | Historial de edición |
| trackMappings | TrackMapping[] | Mapeos de pistas virtuales a físicas |

### 4.2 Compatibilidad de versión

- La versión 1.1.0 es la actual
- La versión 1.0.0 se migra automáticamente a 1.1.0 al deserializar (trackMappings vacío)
- Las versiones futuras deben ser retrocompatibles
- Los campos desconocidos se ignoran en la deserialización
- Los campos faltantes usan valores por defecto

---

## 5. Reglas de negocio críticas

1. **Timecode:** Todas las posiciones se representan como enteros (frames). Nunca usar floats.
2. **Pistas:** Máximo 8 pistas físicas por proyecto.
3. **Cues:** Un cue no puede solaparse con otro en la misma pista.
4. **Locator:** Máximo 100 memorias (00-99).
5. **Clipboard:** Máximo 10 slots.
6. **Grabación:** En modo NORMAL, las grabaciones son no-destructivas (se puede usar UNDO). En modo DESTRUCTIVE, no hay UNDO.
7. **Punch:** En modo NORMAL, no se puede cambiar la selección de pista durante la grabación.
8. **Disco:** Máximo 7 discos SCSI (IDs 0-6).
9. **Project:** El nombre del proyecto tiene máximo 10 caracteres.
10. **Undo:** Solo se aplica a operaciones de grabación y edición. No se puede deshacer carga de proyecto ni eliminación de archivos.

---

## 6. Referencias

- Akai DD8 Plus Operator's Manual, versión 2.20, septiembre de 1998
- Sección TERMINOLOGY (página 5): PROJECT, NOW TIME, CUE, EDIT REGION, IN TIME, OUT TIME, MARK POINT, LIBRARY
- Sección LOCATOR (página 22): STORE, GOTO, memorias 00-99, IN, OUT, MARK
- Sección DISK PAGES (páginas 24-49): NEW PROJECT, LOAD PROJECT, DIRECTORY, FORMATTING, BACKUP, RESTORE
- Sección SYSTEM SETTINGS (páginas 62-86): DIGITAL SETTINGS, SYNC, DISPLAY, RECORD SETUP, OPERATING LEVEL, PRE-READ, TIMES, JOG, REMOTE, TRACK MAPPING
- Sección RECORD MODE (páginas 16-19): NORMAL, DESTRUCTIVE, PUNCH IN/OUT
- Sección GPIO (páginas 92-98): GPI/GPO asignaciones
