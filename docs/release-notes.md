# Release Notes

## Unreleased

- Initial documentation and directory structure.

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

- Fase 1: Decisión de arquitectura (React/TypeScript vs Tkinter) y ADR-001.
- Fase 2: Auditoría documental y matriz funcional verificable.
