# Prototipo Tkinter (referencia versión Fase 0)

Este directorio contiene el prototipo original Tkinter de `akai-gui/main.py`
conservado como referencia versionada. No se debe mezclar con la nueva aplicación
React/TypeScript.

## Estado del prototipo

- **Archivo:** `main.py` (~1.067 líneas, monolítico)
- **Estado:** No arranca (`NameError` en línea 408: `bottom_frame` sin `self.`)
- **Clasificación de elementos:** ~7 KEEP_AS_REFERENCE, ~60 REWRITE
- **Código reutilizable:** máquina de estados de conexión, paleta de colores,
  gestión básica de proyecto, callbacks de autolocator

## Elementos conservados como referencia (KEEP_AS_REFERENCE)

- `_make_autolocator_callback` — factory de callbacks para autolocator
- `_set_simulator_mode`, `_set_offline_mode`, `_set_hardware_mode` — máquina de estados
- `_new_project`, `_open_project` — creación y carga de proyectos desde JSON
- `_show_about` — diálogo "Acerca de"
- `self.mode` — estados: SIMULATOR, DISCONNECTED, CONNECTED, ERROR, UNSUPPORTED
- `self.colors` — paleta de colores del tema visual Akai

## Deuda técnica documentada

Véase `docs/AUDIT-FASE-0.md` para la lista completa de deuda técnica (TD-01 a TD-10).

## Instrucciones

Este prototipo NO debe ejecutarse ni modificarse. Sirve únicamente como
referencia de requisitos visuales y de interacción extraídos durante la
auditoría de Fase 0.