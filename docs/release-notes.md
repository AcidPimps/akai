# Release Notes

## Unreleased

- Fase 12: Sistema, sincronía visual y diagnóstico simulado (SystemPanel con settings, track mapping, sync status, external machine N/A, diagnósticos; store con syncStatus, diagnostics, trackMappings, reset/undo; persistencia de systemSettings y formato 1.1.0 con migración 1.0.0)
- Store: SyncStatus, DiagnosticEvent, TrackMapping; acciones setSync*, addDiagnostic, clearDiagnostics/undo, resetSystemSettings/undo, addTrackMapping/removeTrackMapping/resetTrackMappings
- Componentes: SystemPanel, SystemSettingsForm, TrackMappingPanel, SyncStatusPanel, ExternalMachinePanel, DiagnosticsPanel integrados en App.tsx
- Validación: applySystemSetting (rangos/clamps), validateTrackMapping/validateTrackMappings
- Tests: 148 (unit + component), todos los checks PASS
- Todos los checks: typecheck, lint, format, test (148/148), build PASS
- Store: RecordingState (isRecording, isArmed, armedTracks, recordMode, punchMode, inputSource), meterLevels, acciones setRecordingState/armTrack/disarmTrack/setMeterLevel
- Componente Mixer integrado en App.tsx con estilos CSS
- Corrección: armedTracks de number[] a string[] en RecordingState
- Tests: 12 unitarios + 8 de componente para mixer/grabación
- Todos los checks: typecheck, lint, format, test (104/104), build PASS

## Prototipo actual (`akai-gui/main.py`) — Estado de auditoría (Fase 0)

### Problemas conocidos

- **Crítico:** `NameError` en línea 408: `bottom_frame` no definido (debe ser `self.bottom_frame`). La aplicación no arranca.
- **Alta:** Monolito de 1.067 líneas sin separación de responsabilidades.
- **Alta:** ~40 controles sin callback asignado.
- **Media:** Callbacks de transporte y grabación son solo `messagebox` (placeholders).
- **Media:** Opción "DR16" en formato de disco, fuera del alcance DD8 Plus + DL1500.
- **Baja:** Archivos `__pycache__/` y `*.pyc` en el repositorio.

### Elementos reutilizables como referencia

- Máquina de estados de conexión (SIMULATOR, DISCONNECTED, CONNECTED, ERROR, UNSUPPORTED).
- Paleta de colores del tema visual Akai.
- Gestión básica de proyecto (crear/abrir desde JSON).
- Callbacks de autolocator (STORE, GOTO, IN, OUT, MARK, etc.).

### Próximos pasos

- Fase 1: Decisión de arquitectura (React/TypeScript vs Tkinter) y ADR-001. **COMPLETADA**.
- Fase 2: Auditoría documental y matriz funcional verificable. **COMPLETADA**.
- Fase 3: Modelo de dominio y reglas de negocio. **IMPLEMENTADA** — tipos TypeScript, errores, timecode, serialización y store Zustand.
- Fase 4: Design system y shell de la aplicación. **PENDIENTE** — tokens de diseño, layout, componentes reutilizables.

## Versionado

### v0.3.0 — 29-12-2026

- Fase 12: Sistema, sincronía visual y diagnóstico simulado (SystemPanel, settings, track mapping, sync status, diagnostics, external N/A)
- Formato de proyecto 1.1.0 con migración 1.0.0

### v0.2.0 — 28-12-2026

- Fase 3: Modelo de dominio completo (types, store Zustand, editing engine)
- Fase 4: Design system y shell (Button, Panel, Badge, Meter, Fader, NumericInput, SoftKey, Dialog)
- Fase 5: GRID (timeline, 8 pistas, cues, marcadores, selección, zoom)
- Fase 6: Transporte simulado (play/stop/record/jog/shuttle, timecode)
- Fase 7: Autolocator (memorias 00-99, STORE/GOTO/CLEAR, marcadores IN/OUT/MARK)
- Fase 8: Edición no destructiva (COPY/CUT/ERASE/PASTE/OVERLAY/INSERT/SPLIT/TRIM, undo/redo, clipboard 10 slots)
- Fase 9: Libraries, grupos y macros (CRUD completo, reset para tests, IDs únicos, Library stale-reference fix)
- Fase 10: Mezclador, medidores y grabación simulada (channel strips, RecordingState, meterLevels, armado/disarmado de pistas)
- Fase 11: Persistencia de proyectos (nuevo/abrir/guardar/cerrar, formato versionado 1.0.0, store Zustand con openProject/saveProject/closeProject/newProject/setProjectName/markSaved, componente ProjectManager, tests 12 unitarios + 11 de componente)

### v0.1.0 — 28-12-2026
