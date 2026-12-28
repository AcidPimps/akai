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
- No hay persistencia de proyectos con formato versionado (implementado en TypeScript).
- No hay motor de edición no destructiva (COPY, CUT, PASTE, etc. sin implementar en React).

## Limitaciones del modelo actual (Fase 3 → Fase 4)

- Interfaz de usuario: aún en transición de Tkinter a React/TypeScript
- Sin design system tokens definidos (colores, tipografía, espaciado)
- Estados de UI: SIMULATOR, DISCONNECTED, CONNECTED, ERROR, UNSUPPORTED por definir visualmente
- Diseño responsive: pending para desktop/tablet/mobile
- Accesibilidad: labels, focus, contraste y objetivos táctiles por implementar
