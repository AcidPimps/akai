# Informe de Auditoría — Fase 0 (Auditoría y saneamiento del punto de partida)

**Proyecto:** Akai DD8 Plus + DL1500 GUI  
**Fecha:** 2026-12-28  
**Estado:** Fase 0 — EN CURSO  
**Repositorio:** Git inicializado, commit `7bf3ec0` (backup antes de tocar el prototipo)

---

## 1. Resumen ejecutivo

El prototipo `akai-gui/main.py` (1.067 líneas) es una aplicación Tkinter monolítica que concentra interfaz, estado y lógica de simulación en un único módulo. No arranca debido a un `NameError` en la línea 408 (`bottom_frame` sin `self.`). No existe suite de pruebas, ni configuración de lint/typecheck/CI. Los archivos `__pycache__/` y `.pyc` están presentes en el repositorio y deben excluirse.

---

## 2. Inventario de código — `akai-gui/main.py`

### 2.1 Clase `AkaiGUI`

| Miembro | Tipo | Línea | Descripción | Clasificación |
|---------|------|-------|-------------|---------------|
| `__init__` | Método | 15 | Constructor, crea menú, layout principal, paneles DL1500, clipboards, grabación, proyectos, discos, import/export | REWRITE |
| `_create_menu` | Método | 59 | Barra de menú: Archivo, Modo, Ayuda | REWRITE |
| `_create_dl1500_panel` | Método | 85 | Panel físico virtual DL1500: teclas de pista, GROUP, HELP, NAME, soft-keys F1-F6, timecode, medidores, MIX A/B, utilidades, SHIFT, navegación, teclado numérico, DATA +/-, entrada de timecode, NAME Edit, autolocator, transporte, fader/PAN, LINE OUT/HEADPHONES | REWRITE |
| `_create_main_layout` | Método | 362 | Layout principal: timecode, estado de conexión, grid_frame, bottom_frame con controles de transporte | REWRITE |
| `_create_grid_screen` | Método | 419 | Pantalla GRID: título, regla temporal, indicadores IN/SYNC/OUT/MARK, 8 pistas físicas, info de proyecto, operaciones de cues | REWRITE |
| `_make_autolocator_callback` | Método | 554 | Factory de callbacks para autolocator | KEEP_AS_REFERENCE |
| `_set_simulator_mode` | Método | 560 | Cambia modo a SIMULATOR | KEEP_AS_REFERENCE |
| `_set_offline_mode` | Método | 568 | Cambia modo a DISCONNECTED | KEEP_AS_REFERENCE |
| `_set_hardware_mode` | Método | 575 | Modo hardware (deshabilitado, muestra advertencia) | KEEP_AS_REFERENCE |
| `_new_project` | Método | 582 | Crea nuevo proyecto (dict simple) | KEEP_AS_REFERENCE |
| `_open_project` | Método | 588 | Abre proyecto desde archivo JSON | KEEP_AS_REFERENCE |
| `_on_play` | Método | 610 | Callback PLAY (solo messagebox) | REWRITE |
| `_on_stop` | Método | 615 | Callback STOP (solo messagebox) | REWRITE |
| `_on_record` | Método | 620 | Callback RECORD (solo messagebox) | REWRITE |
| `_on_rewind` | Método | 624 | Callback REWIND (solo messagebox) | REWRITE |
| `_on_fast_forward` | Método | 628 | Callback FF (solo messagebox) | REWRITE |
| `_on_transport` | Método | 632 | Dispatcher de comandos de transporte | REWRITE |
| `_show_about` | Método | 645 | Diálogo "Acerca de" | KEEP_AS_REFERENCE |
| `_on_autolocator` | Método | 658 | Maneja comandos STORE, GOTO, STORE NEXT, IN, OUT, MARK/SYNC, START, END, AUTO LOCATE, REHEARSE, CYCLE, PRE-ROLL | REWRITE |
| `_on_memory_select` | Método | 692 | Selección de memoria de autolocator | REWRITE |
| `_create_clipboards_libraries` | Método | 701 | Secciones Clipboards (10 slots) y Libraries | REWRITE |
| `_create_grabacion` | Método | 768 | Sección Grabación: pista, armado, entrada, monitor, nivel, modos | REWRITE |
| `_on_start_recording` | Método | 841 | Inicio de grabación simulada | REWRITE |
| `_create_proyectos` | Método | 856 | Gestión de proyectos: New, Load, Save, info, recientes, directorio, formato de disco | REWRITE |
| `_on_new_project` | Método | 932 | Nuevo proyecto desde UI | REWRITE |
| `_on_load_project` | Método | 939 | Cargar proyecto (pendiente) | REWRITE |
| `_create_discos` | Método | 943 | Discos y directorios: setup, directory, SCSI ID, info de unidad, espacio, mensajes | REWRITE |
| `_create_import_export` | Método | 1020 | Import/Export: Project, OMF, EDL, Export Project, Export Akai | REWRITE |

### 2.2 Función `main`

| Miembro | Tipo | Línea | Descripción | Clasificación |
|---------|------|-------|-------------|---------------|
| `main` | Función | 1059 | Punto de entrada: crea Tk root, instancia AkaiGUI, mainloop | REWRITE |

### 2.3 Estado de la aplicación (atributos de instancia)

| Atributo | Tipo | Línea | Descripción | Clasificación |
|----------|------|-------|-------------|---------------|
| `self.root` | tk.Tk | 16 | Ventana principal | REWRITE |
| `self.mode` | str | 21 | Modo: SIMULATOR, DISCONNECTED, CONNECTED, ERROR, UNSUPPORTED | KEEP_AS_REFERENCE |
| `self.project` | Optional[Dict] | 22 | Datos del proyecto | REWRITE |
| `self.colors` | Dict[str, str] | 25 | Paleta de colores | KEEP_AS_REFERENCE |
| `self.connection_status` | tk.StringVar | 43 | Variable de estado de conexión | REWRITE |
| `self.grid_frame` | tk.Frame | 388 | Frame central GRID | REWRITE |
| `self.bottom_frame` | tk.Frame | 395 | Frame inferior controles de transporte | REWRITE |
| `self.timecode_label` | tk.Label | 370 | Display de timecode principal | REWRITE |
| `self.connection_label` | tk.Label | 380 | Etiqueta de estado de conexión | REWRITE |
| `self.lcd_display` | tk.Label | 131 | LCD contextual DL1500 | REWRITE |
| `self.dl1500_timecode` | tk.Label | 150 | Timecode DL1500 | REWRITE |
| `self.meter_source` | tk.StringVar | 170 | Fuente de medidores | REWRITE |
| `self.mix_a_var` / `self.mix_b_var` | tk.BooleanVar | 180-181 | Indicadores MIX A/B | REWRITE |
| `self.tc_entry` | tk.Entry | 257 | Entrada de timecode/valor | REWRITE |
| `self.tc_autolocator` | tk.Entry | 286 | Entrada de timecode autolocator | REWRITE |
| `self.memory_list` | tk.Listbox | 296 | Lista de memorias 00-99 | REWRITE |
| `self.level_fader` | tk.Scale | 332 | Fader de nivel | REWRITE |
| `self.pan_control` | tk.Scale | 340 | Control PAN | REWRITE |
| `self.rec_track_var` | tk.StringVar | 779 | Pista de grabación | REWRITE |
| `self.rec_armed` | tk.BooleanVar | 786 | Armado de grabación | REWRITE |
| `self.rec_input_var` | tk.StringVar | 798 | Entrada de grabación | REWRITE |
| `self.monitor_var` | tk.BooleanVar | 805 | Monitorización de entrada | REWRITE |
| `self.rec_level` | tk.Scale | 816 | Nivel de grabación | REWRITE |
| `self.rec_mode_var` | tk.StringVar | 828 | Modo de grabación | REWRITE |
| `self.rec_status` | tk.Label | 836 | Estado de grabación | REWRITE |
| `self.proj_name` | tk.Entry | 891 | Nombre de proyecto | REWRITE |
| `self.proj_type` | tk.StringVar | 896 | Tipo de proyecto | REWRITE |
| `self.proj_info` | tk.Entry | 901 | Información de proyecto | REWRITE |
| `self.recent_proj_list` | tk.Listbox | 909 | Proyectos recientes | REWRITE |
| `self.proj_dir` | tk.Entry | 918 | Directorio de proyecto | REWRITE |
| `self.disk_format` | tk.StringVar | 926 | Formato de disco (proyectos) | REWRITE |
| `self.scsi_id` | tk.StringVar | 969 | SCSI ID | REWRITE |
| `self.disk_id` | tk.Entry | 979 | Identificación de disco | REWRITE |
| `self.disk_format_var` | tk.StringVar | 986 | Formato de disco (discos) | REWRITE |
| `self.disk_space` | tk.Label | 992 | Espacio disponible | REWRITE |
| `self.disk_messages` | tk.Listbox | 1002 | Mensajes de disco | REWRITE |
| `self.meta_display` | tk.Label | 764 | Metadatos de biblioteca | REWRITE |

---

## 3. Errores detectados

### 3.1 Error crítico — `NameError` en línea 408

**Archivo:** `akai-gui/main.py:408`  
**Código:** `btn_frame = tk.Frame(bottom_frame, bg=self.colors["background"])`  
**Problema:** `bottom_frame` no está definido; el atributo correcto es `self.bottom_frame` (definido en línea 395).  
**Impacto:** La aplicación no arranca. `NameError: name 'bottom_frame' is not defined`.  
**Reproducción:** Ejecutar `python akai-gui/main.py`.  
**Gravedad:** Crítica — bloquea cualquier uso del prototipo.

### 3.2 Controles sin callback

Varios botones en el prototipo no tienen `command` asignado:
- Teclas de pista (Track 1-8) en `_create_dl1500_panel` (líneas 104-108)
- Botones GROUP G1-G4 (líneas 115-118)
- Botones HELP y NAME (líneas 123-128)
- Soft-keys F1-F6 (líneas 142-145)
- Botones de utilidades DISK DIRECTORY, SYSTEM, etc. (líneas 204-209)
- Botones Shift+1 a Shift+4 (líneas 216-219)
- Botón ENTRAR (línea 226-227)
- Teclado numérico (líneas 239-242)
- Botones DATA + y DATA - (líneas 247-250)
- Botón NAME Edit (línea 263-264)
- Botones de transporte PLAY, STOP, RECORD, REWIND, FF, REW en DL1500 panel (líneas 313-316) — estos SÍ tienen callback en bottom_frame pero no en el panel DL1500
- Botones JOG y SHUTTLE (líneas 321-324)
- Botones ENABLE, OUT A, OUT B (líneas 347-352)
- Botones LINE OUT y HEADPHONES (líneas 357-360)
- Botones de selección de pista, Mute, Arm en GRID (líneas 484-502)
- Botones de operaciones de cues SELECT, MULTI SELECT, COPY, CUT, ERASE, PASTE, OVERLAY, INSERT, SPLIT, TRIM, UNDO, REDO (líneas 548-552)
- Botones de clipboard Copy, Cut, Paste, Clear (líneas 723-737)
- Botones de biblioteca (líneas 754-757)
- Botones de proyecto Save Project, Save As (líneas 877-880)
- Botones de disco Setup Disk, Show Directory, Detectar unidades (líneas 954-961, 1011-1012)
- Botones de import/export (líneas 1031-1056)

**Impacto:** Controles visuales sin funcionalidad asociada.  
**Gravedad:** Alta — engaña al usuario sobre capacidades implementadas.

### 3.3 Controles con solo messagebox (placeholders)

Los callbacks de transporte (`_on_play`, `_on_stop`, `_on_record`, `_on_rewind`, `_on_fast_forward`) y grabación (`_on_start_recording`) solo muestran `messagebox` sin modificar el estado de la aplicación.  
**Gravedad:** Media — simulación superficial sin lógica de dominio.

### 3.4 Referencia a modelos de hardware no verificados

En `_create_proyectos` (línea 927) y `_create_discos` (línea 987), el `OptionMenu` incluye "DR16" como opción de formato de disco, aunque el alcance del proyecto es solo DD8 Plus + DL1500.  
**Gravedad:** Media — viola la regla de no inventar compatibilidad.

### 3.5 Archivos generados en el repositorio

- `akai-gui/__pycache__/main.cpython-314.pyc` — bytecode generado, no debe estar en el repositorio fuente.

---

## 4. Clasificación de elementos

| Clasificación | Cantidad | Elementos |
|---------------|----------|-----------|
| `KEEP_AS_REFERENCE` | 7 | `_make_autolocator_callback`, `_set_simulator_mode`, `_set_offline_mode`, `_set_hardware_mode`, `_new_project`, `_open_project`, `_show_about`, `self.mode`, `self.colors` |
| `REWRITE` | ~60 | Casi todos los métodos de UI, controles, estado de aplicación |
| `REMOVE` | 0 | Ningún elemento marcado para eliminación directa |
| `UNKNOWN` | 0 | Todos los elementos han sido clasificados |

---

## 5. Lista de deuda técnica

| ID | Severidad | Descripción | Pasos de reproducción |
|----|-----------|-------------|----------------------|
| TD-01 | Crítica | `NameError` en línea 408: `bottom_frame` sin `self.` | Ejecutar `python akai-gui/main.py` |
| TD-02 | Alta | Monolito de 1.067 líneas sin separación de responsabilidades | Revisar estructura de `main.py` |
| TD-03 | Alta | ~40 controles sin callback asignado | Revisar cada método `_create_*` |
| TD-04 | Media | Callbacks de transporte y grabación son solo `messagebox` | Ejecutar y observar comportamiento |
| TD-05 | Media | Referencia a "DR16" en opciones de disco (fuera de alcance) | Línea 927 y 987 de `main.py` |
| TD-06 | Media | No hay suite de pruebas automatizadas | Ausencia de directorio `tests/` |
| TD-07 | Media | No hay configuración de lint (Ruff), typecheck (Mypy) ni CI | Ausencia de archivos de configuración |
| TD-08 | Baja | `__pycache__/` y `.pyc` en el repositorio | `find . -name "*.pyc"` |
| TD-09 | Baja | `docs/data-model.md` solo enumenta entidades sin campos ni invariantes | Leer `docs/data-model.md` |
| TD-10 | Baja | `docs/functional-matrix.csv` tiene solo 6 filas, sin trazabilidad | Leer `docs/functional-matrix.csv` |

---

## 6. Código reutilizable como lógica independiente

El siguiente código puede extraerse como lógica independiente sin depender de Tkinter:

1. **Gestión de modo de conexión** (`_set_simulator_mode`, `_set_offline_mode`, `_set_hardware_mode`): Máquina de estados simple con 5 estados (SIMULATOR, DISCONNECTED, CONNECTED, ERROR, UNSUPPORTED).
2. **Gestión de proyecto básico** (`_new_project`, `_open_project`): Creación y carga de proyectos desde JSON.
3. **Callbacks de autolocator** (`_on_autolocator`): Lógica de STORE, GOTO, IN, OUT, MARK, etc. con validación básica de timecode.
4. **Paleta de colores** (`self.colors`): Definición de tema visual Akai (carbons, grises, rojo peligro, ámbar, etc.).

Todo el resto está acoplado a Tkinter y requiere reescritura.

---

## 7. Conclusión de la auditoría

El prototipo es una fuente de requisitos visuales y de interacción, pero no es una base validada para añadir más funciones. No se debe ampliar el monolito sin cerrar primero la decisión de arquitectura (Fase 1) y completar la auditoría documental (Fase 2).

**Gate 0 — Estado actual:** BLOCKED (pendiente de completar clasificación, deuda técnica, y actualización de docs)

---

## 8. Próximos pasos para completar Gate 0

1. [ ] Crear `.gitignore` excluyendo `__pycache__/` y `*.pyc`
2. [ ] Actualizar `docs/known-limitations.md` con hallazgos de auditoría
3. [ ] Actualizar `docs/release-notes.md` con estado del prototipo
4. [ ] Confirmar backup de trabajo (commit `7bf3ec0` existe)
5. [ ] Pasar a Fase 1 (Decisión de arquitectura)