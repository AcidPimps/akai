# Screen Map

Navigation map for the Akai control GUI.

## Top-level areas

| Área | Evidencia | Implementación | Notas |
|------|-----------|----------------|-------|
| Grid | UNVERIFIED | SIMULATED | Pantalla principal con regla temporal, 8 pistas, cues |
| Transport | UNVERIFIED | SIMULATED | PLAY, STOP, RECORD, REWIND, FF, JOG, SHUTTLE |
| Autolocator | UNVERIFIED | SIMULATED | Memorias 00-99, STORE, GOTO, IN, OUT, MARK |
| Editing | UNVERIFIED | SIMULATED | COPY, CUT, ERASE, PASTE, OVERLAY, INSERT, SPLIT, TRIM, UNDO, REDO |
| Clipboard | UNVERIFIED | SIMULATED | 10 slots, Copy/Cut/Paste/Clear |
| Library | UNVERIFIED | SIMULATED | Crear/abrir/cerrar, navegar clips |
| Mixer | UNVERIFIED | SIMULATED | Fader, pan, asignaciones, medidores |
| Recording | UNVERIFIED | SIMULATED | Selección de pista, armado, entrada, modos |
| Projects | UNVERIFIED | SIMULATED | New, Load, Save, Save As, info, recientes |
| Disks | UNVERIFIED | NOT_STARTED | Disk Setup, Directory, SCSI ID, info unidad |
| Import/Export | UNVERIFIED | NOT_STARTED | Project, OMF, EDL, Export Project, Export Akai |
| System | UNVERIFIED | SIMULATED | System Settings, preferencias (Fase 12) |
| Sync Status | UNVERIFIED | SIMULATED | Estados visuales de clock/timecode/sync (sin hardware) (Fase 12) |
| External Machines | NOT_APPLICABLE | NOT_APPLICABLE | External Machine y DSP sin hardware físico (Fase 12) |
| Diagnostics | UNVERIFIED | SIMULATED | Diagnóstico y mensajes de error simulados (Fase 12) |
| Macros | UNVERIFIED | SIMULATED | Macros configurables, sin comandos físicos |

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
| `SIMULATED` | Función implementada en simulador; marcada como no verificada contra hardware |