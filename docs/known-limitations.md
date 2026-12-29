# Known Limitations

## Limitaciones del prototipo actual (`akai-gui/main.py`)

- **No arranca:** `NameError` en línea 408 (`bottom_frame` sin `self.`). El atributo correcto es `self.bottom_frame`.
- **Monolito:** 1.067 líneas en un único módulo sin separación de UI, estado y lógica de simulación.
- **Controles sin callback:** Aproximadamente 40 botones y controles no tienen acción asignada.
- **Callbacks placeholder:** Los callbacks de transporte y grabación solo muestran `messagebox` sin modificar el estado de la aplicación.
- **Sin pruebas:** No existe suite de pruebas automatizadas.
- **Sin calidad de código:** No hay configuración de Ruff, Mypy, pytest ni CI.
- **Archivos generados en el repositorio:** `akai-gui/__pycache__/` y `*.pyc` presentes y deben excluirse.
- **Referencia a hardware fuera de alcance:** Opción "DR16" en opciones de disco (líneas 927 y 987), aunque el alcance es solo DD8 Plus + DL1500.

## Limitaciones funcionales (simulador)

- No physical hardware synchronization yet (simulator only).
- No AKAINET/serial/MIDI/SCSI protocols implemented.
- DD8 Plus specific features pending verification against hardware.
- No se representa señal de audio real (modo simulador estricto).
- La persistencia de proyectos usa formato versionado 1.1.0 con migración desde 1.0.0.
- El motor de edición no destructiva está implementado en TypeScript (COPY, CUT, PASTE, etc.).

## Limitaciones verificadas en la implementación actual

- Track Mapping es simulado; la numeración y semántica de pistas virtuales no están verificadas contra el manual.
- El estado de sincronía es visual y efímero; no hay protocolo, bloqueo real ni word clock.
- El offset de sincronía es simulado y no se valida contra hardware.
- El log de diagnóstico es en memoria; no se persiste ni se exporta.
- External Machine, DSP, MIDI, GPI/GPO y Biphase no aplican al alcance 1+1 y están deshabilitados.
- La configuración de sistema se persiste con el proyecto (formato 1.1.0); no hay almacenamiento independiente (localStorage).
- No hay pruebas end-to-end para la Fase 12; la cobertura es unitaria y de componentes.
- Las funciones marcadas UNVERIFIED en la matriz no se afirman como compatibles con hardware real.