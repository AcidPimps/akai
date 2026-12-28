# Screen Map

Navigation map for the Akai control GUI.

## Top-level areas

| Área | Estado | Evidencia | Notas |
|------|--------|-----------|-------|
| Grid | UNVERIFIED | Sin página de manual verificada | Pantalla principal con regla temporal, 8 pistas, cues |
| Transport | UNVERIFIED | Sin página de manual verificada | PLAY, STOP, RECORD, REWIND, FF, JOG, SHUTTLE |
| Autolocator | UNVERIFIED | Sin página de manual verificada | Memorias 00-99, STORE, GOTO, IN, OUT, MARK |
| Editing | UNVERIFIED | Sin página de manual verificada | COPY, CUT, ERASE, PASTE, OVERLAY, INSERT, SPLIT, TRIM, UNDO, REDO |
| Clipboard | UNVERIFIED | Sin página de manual verificada | 10 slots, Copy/Cut/Paste/Clear |
| Library | UNVERIFIED | Sin página de manual verificada | Crear/abrir/cerrar, navegar clips |
| Mixer | UNVERIFIED | Sin página de manual verificada | Fader, pan, asignaciones, medidores |
| Recording | UNVERIFIED | Sin página de manual verificada | Selección de pista, armado, entrada, modos |
| Projects | UNVERIFIED | Sin página de manual verificada | New, Load, Save, Save As, info, recientes |
| Disks | UNVERIFIED | Sin página de manual verificada | Disk Setup, Directory, SCSI ID, info unidad |
| Import/Export | UNVERIFIED | Sin página de manual verificada | Project, OMF, EDL, Export Project, Export Akai |
| System | UNVERIFIED | Sin página de manual verificada | System Settings, preferencias |
| Sync Status | UNVERIFIED | Sin página de manual verificada | Estados visuales de clock/timecode/sync (sin hardware) |
| External Machines | NOT_APPLICABLE | No aplica a alcance 1+1 | External Machine y DSP sin hardware físico |
| Diagnostics | UNVERIFIED | Sin página de manual verificada | Diagnóstico y mensajes de error simulados |
| Macros | UNVERIFIED | Sin página de manual verificada | Macros configurables, sin comandos físicos |

## Navigation rules

- Every screen reachable from the main menu.
- Destructive actions require confirmation.
- Simulated (non-hardware) actions are clearly labeled.
- Functions marked `UNVERIFIED` in the functional matrix appear disabled or with a warning label in the UI.
- Functions marked `NOT_APPLICABLE` are hidden or disabled in the UI.

## Estados de función

| Etiqueta | Significado en la UI |
|----------|---------------------|
| `VERIFIED` | Función confirmada con referencia de manual (manual, versión, página) |
| `PARTIAL` | Función parcialmente documentada, requiere verificación completa |
| `UNVERIFIED` | Función sin verificación documental; aparece deshabilitada o con advertencia |
| `NOT_APPLICABLE` | Función no aplicable al alcance DD8 Plus + DL1500; oculta o deshabilitada |
