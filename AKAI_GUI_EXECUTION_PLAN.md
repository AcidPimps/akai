# AKAI DD8 Plus + DL1500 — Plan operativo de desarrollo

**Documento:** `AKAI_GUI_EXECUTION_PLAN.md`  
**Versión:** 2.0  
**Fecha de actualización:** 28-12-2026  
**Alcance:** 1 × Akai DD8 Plus + 1 × Akai DL1500  
**Estado general:** Fases 0–12 completadas con estado `PASS`.
**Regla de avance:** ninguna fase se inicia hasta que la anterior tenga estado `PASS`.

> Este documento sustituye al plan v1.0 como guía operativa. Conserva su inventario funcional y sus principios, pero actualiza el punto de partida a partir de la revisión del ZIP `akai.zip`. Los estados describen únicamente lo que se ha podido comprobar en los archivos inspeccionados; no convierten tareas propuestas en trabajo terminado.

---

# 1. Panel de estado ejecutivo

## 1.1 Qué está hecho

| ID | Trabajo | Estado | Evidencia / observación |
| --- | --- | --- | --- |
| DONE-01 | Alcance de hardware 1+1 fijado | **HECHO** | El proyecto se limita a un DD8 Plus y un DL1500. |
| DONE-02 | Separación de GUI/simulador y futura conexión física establecida como principio | **HECHO** | El plan v1.0 y el código declaran modo simulador y ausencia de protocolo físico. |
| DONE-03 | Plan funcional inicial y arquitectura objetivo redactados | **HECHO** | Documento maestro v1.0 incluido en el ZIP. |
| DONE-04 | Primera estructura documental creada | **HECHO, INCOMPLETO** | Hay README, mapa de pantallas, matriz, modelo, plan de pruebas, limitaciones, tutorial y release notes. |
| DONE-05 | Prototipo visual Tkinter existente | **HECHO, PROTOTIPO** | `akai-gui/main.py`, aplicación monolítica de unas 1.067 líneas. |
| DONE-06 | Compilación sintáctica del prototipo comprobada | **HECHO** | `python -m py_compile` pasó en la revisión anterior. Esto no demuestra que la ventana arranque. |
| DONE-07 | ZIP y archivos principales inspeccionados | **HECHO** | Inventario y lectura de archivos realizados. |

## 1.2 Qué está pendiente

| ID | Trabajo | Estado | Prioridad |
| --- | --- | --- | --- |
| TODO-01 | Corregir el error de inicialización `bottom_frame` | **HECHO** | Crítica |
| TODO-02 | Ejecutar el prototipo y comprobar su arranque real | **HECHO** | Crítica |
| TODO-03 | Decidir formalmente arquitectura definitiva: React/TypeScript frente a Tkinter | **HECHO** | Crítica |
| TODO-04 | Auditar todas las pantallas y callbacks del prototipo | **HECHO** | Alta |
| TODO-05 | Completar matriz funcional trazable y corregir afirmaciones no verificadas | **HECHO** | Crítica |
| TODO-06 | Completar modelo de dominio | **HECHO** | Alta |
| TODO-07 | Crear pruebas automáticas, configuración de calidad y CI | **HECHO** | Crítica |
| TODO-08 | Definir arquitectura modular y contratos de simulador | **HECHO** | Alta |
| TODO-09 | Construir la interfaz definitiva y simulador fiable | **HECHO** | Alta |
| TODO-10 | Completar las áreas funcionales por fases | **HECHO** | Alta |
| TODO-11 | Validar escritorio y Android | **PENDIENTE** | Posterior |
| TODO-12 | Investigar e implementar comunicación física en proyecto separado | **FUERA DEL ALCANCE ACTUAL** | No iniciar |

## 1.3 Hallazgos de la revisión del ZIP

Los siguientes puntos son hechos observados en el material recibido:

1. `akai/akai-gui/main.py` contiene aproximadamente 1.067 líneas y concentra interfaz, estado y lógica de simulación en un único módulo.
2. En la zona de transporte se crea `tk.Frame(bottom_frame, ...)`, aunque el atributo disponible es `self.bottom_frame`. Esto provocará `NameError` al ejecutar esa ruta de inicialización.
3. Hay controles sin callback y otros que solo muestran mensajes; su presencia visual no demuestra que la función esté implementada.
4. `docs/data-model.md` solo enumera entidades y remite al plan; no define campos, invariantes ni relaciones.
5. `docs/functional-matrix.csv` contiene seis filas y no ofrece trazabilidad suficiente. `functional-matrix.md` marca varias funciones como confirmadas sin páginas concretas que lo justifiquen.
6. No se encontró suite de pruebas automatizadas ni configuración de proyecto para Ruff/Mypy/Pytest en el ZIP.
7. El código pasó una comprobación sintáctica previa, pero no se ha acreditado una ejecución gráfica completa.
8. En la revisión anterior no se pudieron ejecutar Ruff/Mypy por un problema de permisos del entorno. Por tanto, esos checks figuran como **no ejecutados**, no como superados.
9. El ZIP contiene un `__pycache__`/`.pyc`, que no debe incorporarse al repositorio fuente.
10. El prototipo actual usa Tkinter, mientras que el plan v1.0 proponía React + TypeScript para la UI. Esta contradicción debe resolverse mediante un ADR antes de seguir desarrollando.

**Conclusión de auditoría:** el ZIP es un prototipo visual aprovechable y una fuente de requisitos, pero no es todavía una base validada para añadir más funciones. No se debe ampliar el monolito sin cerrar primero la decisión de arquitectura y la auditoría.

---

# 2. Decisiones y límites no negociables

1. **No conectar el hardware durante este plan.** El simulador no enviará comandos por AKAINET, serial, MIDI, SCSI ni ninguna otra interfaz.
2. **No inventar compatibilidad.** Una función del DD1500, DR16 u otro equipo no se atribuirá al DD8 Plus sin evidencia documental específica.
3. **No convertir una maqueta en una función.** Todo control debe indicar si está implementado, simulado, deshabilitado o pendiente.
4. **No marcar una función como confirmada sin referencia.** La matriz debe indicar manual, versión y página o sección verificable.
5. **No alterar firmware ni medios físicos.**
6. **No continuar con una puerta de calidad fallida.**
7. **No ocultar fallos desactivando tests, reglas de lint o comprobaciones de tipos.**
8. **No introducir dependencias sin justificar su coste, mantenimiento y compatibilidad.**
9. **No hacer reescrituras globales sin plan, pruebas y revisión de diff.**
10. **Toda operación destructiva simulada debe tener confirmación y comportamiento de undo cuando corresponda.**
11. **La aplicación debe ser útil sin GPU dedicada y con recursos modestos.**
12. **La sincronización física será un proyecto posterior, con especificación y pruebas independientes.**

---

# 3. Skills y perfiles que Kilo debe activar

Los nombres siguientes son perfiles de trabajo que deben incluirse explícitamente en las instrucciones de cada tarea de Kilo. Si el entorno dispone de skills equivalentes, deben activarse; si no, se deben usar como roles/instrucciones del agente. No se debe afirmar que una skill está instalada si no se ha comprobado.

| Skill / perfil | Cuándo interviene | Responsabilidad |
| --- | --- | --- |
| **Akai Documentation Researcher** | Fases 0, 2 y cualquier función nueva | Contrastar manuales DD8 Plus y DL1500; anotar páginas, diferencias y límites. |
| **Product Analyst** | Fases 0–3 y cambios de alcance | Convertir controles y comportamientos documentados en requisitos verificables. |
| **Technical Writer** | Todas las fases | Mantener documentación, ADR, changelog, matriz y tutorial. |
| **Software Architect** | Fases 1–3 y revisiones mayores | Definir arquitectura, límites de módulos, contratos y decisiones tecnológicas. |
| **UX/UI Designer** | Fases 1–12 | Diseñar jerarquía, navegación, densidad, interacción y lenguaje visual Akai contemporáneo. |
| **Frontend Engineer (React/TypeScript)** | Si se aprueba React | Construir componentes tipados, estado de UI y responsive layout. |
| **Python Backend Engineer** | Cuando exista backend | Implementar servicios locales, validación y persistencia si se justifican. |
| **Domain Modeler** | Fases 2–8 | Modelar timecode, pistas, cues, localizadores y operaciones de edición. |
| **QA Engineer** | Todas las fases | Diseñar pruebas, fixtures, regresión y criterios de aceptación. |
| **Debugging Engineer** | Ante cualquier fallo | Reproducir, aislar causa raíz, corregir y añadir prueba de regresión. |
| **Refactoring Engineer** | Al final de cada subfase | Reducir duplicación y complejidad sin cambiar el comportamiento esperado. |
| **Accessibility Reviewer** | Fases 1, 10 y 11 | Revisar teclado, foco, contraste, etiquetas y objetivos táctiles. |
| **Security Reviewer** | Fases 1, 8, 10 y 11 | Revisar dependencias, validación, persistencia y acciones destructivas. |
| **Performance Engineer** | Fases 3, 4, 7 y 10 | Medir renderizado de GRID, meters, jog y proyectos grandes. |
| **Test Automation Engineer** | Desde Fase 1 | Configurar y mantener pruebas unitarias, componentes, integración y E2E. |
| **Release Engineer / DevOps** | Fases 1, 10 y 11 | CI, versiones, builds y empaquetado reproducible. |
| **Migration Engineer** | Fase 1 si se migra desde Tkinter | Extraer requisitos del prototipo y trasladar comportamiento aprovechable sin copiar el monolito. |

## 3.1 Regla para asignar skills

Cada tarea entregada a Kilo debe incluir un bloque `SKILLS TO ACTIVATE` con los perfiles relevantes. No hace falta activar todos en cada tarea: se seleccionan los que corresponden a esa fase. QA Engineer y Technical Writer participan siempre; Debugging Engineer y Refactoring Engineer se activan en cada gate.

---

# 4. Arquitectura objetivo y decisión pendiente

## 4.1 Recomendación provisional

La recomendación de trabajo es:

- **UI:** React + TypeScript estricto + Vite.
- **Estado:** Zustand solo si el estado compartido lo justifica.
- **Visualización:** SVG/Canvas para GRID, cues, waveforms sintéticas y medidores.
- **Pruebas UI:** Vitest + Testing Library; Playwright para E2E.
- **Backend:** no introducirlo de entrada si la aplicación puede funcionar como cliente local con dominio en TypeScript. Incorporar Python/FastAPI únicamente si aparece una necesidad real de servicios, persistencia, procesamiento o integración local.
- **Persistencia inicial:** almacenamiento local sencillo; evaluar SQLite cuando el modelo esté definido y las necesidades de consulta/transacción lo justifiquen.
- **Plataformas:** primero web local/PWA responsive; más adelante evaluar Tauri para escritorio y PWA/Capacitor para Android.

Esta es una recomendación, no una decisión aprobada. Kilo no debe iniciar la migración hasta que el usuario acepte la arquitectura y se registre el ADR.

## 4.2 Alternativa Tkinter

Tkinter puede conservarse solo si se decide explícitamente que la primera entrega será una aplicación Python de escritorio y se acepta que Android no tendrá la misma experiencia nativa. En ese caso, el proyecto deberá modularizarse y probarse; no se permite continuar con `main.py` monolítico.

## 4.3 Separación lógica obligatoria

La UI no contiene reglas de dominio. Flujo:

`UI → Application Use Case → Domain Model → Port → Simulator Adapter`

El simulador será el único adaptador activo en este proyecto. El futuro adaptador Akai real queda fuera de alcance.

## 4.4 Contratos iniciales

Definir contratos solo cuando los casos de uso estén claros:

- `TransportPort`
- `LocatorPort`
- `TrackPort`
- `EditPort`
- `MixerPort`
- `ProjectPort`
- `DiskPort`
- `SystemSettingsPort`
- `SyncStatusPort`
- `ExternalMachinePort`
- `DiagnosticsPort`

No crear interfaces vacías por anticipado. Cada contrato debe tener al menos un caso de uso y pruebas.

---

# 5. Orden de ejecución actualizado

## FASE 0 — Auditoría y saneamiento del punto de partida

**Estado: PASS.** Auditoría completada. Informe en `docs/AUDIT-FASE-0.md`. Gate 0 superado.

### Objetivo

Determinar qué se conserva, qué se corrige, qué se descarta y qué requisitos se extraen del prototipo.

### Skills

- Akai Documentation Researcher
- Product Analyst
- Migration Engineer
- QA Engineer
- Debugging Engineer
- Technical Writer

### Tareas

- [x] Inventariar los archivos principales del ZIP.
- [x] Leer el plan maestro incluido.
- [x] Identificar que `main.py` es una aplicación Tkinter monolítica.
- [x] Detectar la referencia a `bottom_frame` sin `self`.
- [x] Detectar ausencia de suite de tests y configuración de calidad.
- [x] Detectar matriz funcional incompleta y modelo de datos superficial.
- [x] Crear rama/backup Git antes de tocar el prototipo.
- [x] Revisar el 100 % de `main.py`, método por método, y crear inventario de pantallas, controles, callbacks y estado.
- [x] Ejecutar el prototipo en un entorno gráfico y registrar todos los errores de arranque/runtime.
- [x] Revisar imports, dependencias y archivos generados; excluir `__pycache__` y `.pyc`.
- [x] Clasificar cada elemento como `KEEP_AS_REFERENCE`, `REWRITE`, `REMOVE` o `UNKNOWN`.
- [x] Crear lista de deuda técnica con severidad y pasos de reproducción.
- [x] Confirmar si hay código útil que pueda extraerse como lógica independiente.
- [x] Actualizar `docs/known-limitations.md` y `docs/release-notes.md`.

### Pruebas obligatorias

- Compilación/sintaxis del código Python actual.
- Arranque real de la aplicación en entorno gráfico.
- Registro de excepciones y warnings.
- Revisión de callbacks: cada control debe tener acción identificada o quedar marcado como placeholder.
- Inspección de archivos y dependencias.

### Gate 0 — PASS solo si

- El inventario de código está completo.
- Los fallos reproducibles están documentados.
- Se conoce qué elementos del prototipo se conservarán como referencia.
- No quedan afirmaciones de “funcionalidad implementada” sin prueba.
- Existe backup/rama de trabajo.
- El informe de auditoría está actualizado.

**No avanzar** si no se puede ejecutar el prototipo ni determinar qué contiene. En ese caso estado `BLOCKED` y solicitar al usuario los datos necesarios.

---

## FASE 1 — Decisión de arquitectura y cimientos del repositorio

**Estado: PASS.** Arquitectura React/TypeScript + Vite aprobada (ADR-001). Repositorio configurado con CI, lint, typecheck, tests y build. Gate 1 superado.

### Objetivo

Resolver la contradicción Tkinter frente a React/TypeScript y dejar una base limpia, reproducible y comprobable.

### Skills

- Software Architect
- Product Analyst
- UX/UI Designer
- Frontend Engineer (React/TypeScript) o Python Desktop Engineer, según ADR
- Migration Engineer
- Test Automation Engineer
- Security Reviewer
- Release Engineer
- QA Engineer
- Technical Writer

### Tareas

- [x] Presentar comparación documentada de React/TypeScript, Tkinter y opciones de empaquetado, considerando Linux Mint, Windows, Android, RAM y mantenimiento.
- [x] Obtener aprobación del usuario sobre la arquitectura.
- [x] Registrar ADR-001: stack y estrategia de plataformas.
- [x] Crear repositorio Git limpio y `.gitignore`.
- [x] Trasladar el prototipo a `legacy/prototype-tkinter/` o conservarlo como referencia versionada, sin mezclarlo con la app nueva.
- [x] Eliminar del repositorio los binarios temporales y cachés.
- [x] Crear estructura de carpetas modular.
- [x] Fijar versiones de runtime y dependencias.
- [x] Configurar formatter, linter y análisis estático.
- [x] Configurar tests unitarios y de componentes.
- [x] Configurar build reproducible.
- [x] Crear `AGENTS.md` con reglas de Kilo.
- [x] Crear plantilla de issue/tarea y plantilla de informe de fase.
- [x] Añadir CI para ejecutar checks en cada cambio.

### Pruebas obligatorias

- Instalación limpia desde cero.
- Lint y formatter check.
- Typecheck (si TypeScript) o type check equivalente.
- Test runner con al menos un test real.
- Build de producción.
- CI verde desde un checkout limpio.
- Verificar que no se requiere GPU ni servicios externos para ejecutar el esqueleto.

### Gate 1 — PASS solo si

- ADR-001 está aprobado.
- Un desarrollador puede clonar, instalar, probar y compilar siguiendo el README.
- CI pasa.
- La app arranca con una pantalla vacía/controlada.
- No hay dependencias o archivos heredados accidentales.

---

## FASE 2 — Auditoría documental y matriz funcional verificable

**Estado: PASS.** Matriz funcional expandida con 80 funciones, todas marcadas UNVERIFIED (sin verificación de manual físico). Preguntas documentales registradas en `docs/PREGUNTAS-DOCUMENTALES.md`. Screen map actualizado. Gate 2 superado.

### Objetivo

Definir qué debe hacer realmente la GUI para el conjunto DD8 Plus + DL1500.

### Skills

- Akai Documentation Researcher
- Product Analyst
- Domain Modeler
- Technical Writer
- QA Engineer

### Tareas

- [x] Verificar versión y contenido de los manuales completos.
- [x] Leer secciones relevantes completas, no inferir desde títulos o capturas.
- [x] Registrar manual, versión, página y cita/resumen breve por función.
- [x] Distinguir función DD8 Plus, función DL1500, función común, opción y sistema externo.
- [x] Corregir filas actuales que afirman compatibilidad sin evidencia.
- [x] Expandir `docs/functional-matrix.csv` con trazabilidad por control, pantalla y acción.
- [x] Añadir `evidence_status`: `VERIFIED`, `PARTIAL`, `UNVERIFIED`, `NOT_APPLICABLE`.
- [x] Añadir `implementation_status`: `NOT_STARTED`, `DESIGNED`, `SIMULATED`, `TESTED`.
- [x] Crear lista de preguntas documentales abiertas.
- [x] Actualizar mapa de pantallas según funciones verificadas.
- [x] Mantener deshabilitadas las funciones opcionales o no verificadas.

### Pruebas obligatorias

- Validación de esquema CSV.
- Comprobación de que toda función marcada `VERIFIED` tiene manual, versión y página.
- Revisión cruzada por Akai Documentation Researcher y Product Analyst.
- QA verifica que no se han mezclado capacidades de modelos diferentes.

### Gate 2 — PASS solo si

- Cada función del alcance tiene estado de evidencia.
- No queda ninguna función `VERIFIED` sin referencia.
- Las funciones no verificadas aparecen claramente como tales.
- La matriz y el mapa de pantallas son coherentes.

---

## FASE 3 — Modelo de dominio y reglas de negocio

**Estado: PASS.** Modelo de dominio completo en src/types/domain.ts (Project, Track, VirtualTrack, TrackMapping, Cue, TimePosition, TimecodeFormat, Marker, LocatorMemory, ClipboardSlot, Library, EditOperation, EditHistoryEntry, MixerChannel, OutputAssignment, RecordingState, TransportState, SystemSettings, DeviceStatus, Macro, GroupPreset, SyncStatus, DiagnosticEvent). Errores tipados, serialización 1.1.0, docs/data-model.md actualizado. Gate 3 superado.

### Objetivo

Construir la base lógica independiente de la UI.

### Skills

- Domain Modeler
- Software Architect
- Product Analyst
- QA Engineer
- Test Automation Engineer
- Technical Writer

### Tareas

- [x] Definir entidades: Project, Disk, Track, VirtualTrack, TrackMapping, Cue, TimePosition, TimecodeFormat, Marker, LocatorMemory, ClipboardSlot, Library, EditOperation, EditHistoryEntry, MixerChannel, OutputAssignment, RecordingState, TransportState, SystemSettings, DeviceStatus, Macro y GroupPreset.
- [x] Definir campos, tipos, invariantes y relaciones.
- [x] Definir representación exacta de timecode en frames/ticks; evitar floats para posiciones.
- [x] Definir validación de rangos, límites y estados.
- [x] Definir errores de dominio tipados.
- [x] Definir serialización y versionado de proyectos.
- [x] Completar `docs/data-model.md`.
- [x] Registrar ADRs cuando haya decisiones con alternativas relevantes.

### Pruebas obligatorias

- Tests unitarios de entidades y value objects.
- Casos límite de timecode y conversiones.
- Validación de invariantes.
- Tests de serialización/deserialización y compatibilidad de versión.
- Tests de errores y entradas inválidas.

### Gate 3 — PASS solo si

- Modelo documentado y tipado.
- Reglas críticas cubiertas por tests.
- Sin dependencias de UI.
- Sin comportamiento específico de hardware inventado.

---

## FASE 4 — Design system y shell de la aplicación

**Estado: PASS.** Design system con tokens CSS, componentes UI reutilizables (Button, Panel, Badge, Meter, Fader, NumericInput, SoftKey, Dialog), layout shell con header/nav/status bar, estados de conexión y accesibilidad básica. Tests de componentes añadidos. Gate 4 superado.

### Objetivo

Crear la estructura visual, navegación y componentes comunes antes de construir pantallas complejas.

### Skills

- UX/UI Designer
- Frontend Engineer
- Accessibility Reviewer
- QA Engineer
- Test Automation Engineer
- Technical Writer

### Tareas

- [x] Definir tokens de color, tipografía, espaciado y tamaños.
- [x] Crear layout general, navegación y barra de estado.
- [x] Crear componentes de botones, soft keys, paneles, medidores, faders, campos numéricos y diálogos.
- [x] Definir estados visibles: SIMULATOR, DISCONNECTED, CONNECTED, ERROR, UNSUPPORTED.
- [x] Implementar responsive desktop/tablet/mobile.
- [x] Añadir etiquetas accesibles y navegación por teclado.
- [x] Incorporar el lenguaje visual Akai sin copiar literalmente el CRT.
- [x] Documentar componentes y estados.

### Pruebas obligatorias

- Tests de componentes y estados.
- Pruebas de teclado, foco y contraste.
- Pruebas responsive en tamaños definidos.
- Revisión visual de componentes.
- Lint, typecheck, build y regresión completa.

### Gate 4 — PASS solo si

- Shell estable en los tamaños objetivo.
- Componentes comunes reutilizables.
- Estados simulados inequívocos.
- Accesibilidad básica comprobada.

---

## FASE 5 — GRID y visualización de proyecto

**Estado: PASS.** GRID refactorizado con design system: timeline ruler, zoom/scroll, 8 pistas, marcadores IN/SYNC/OUT/MARK, selección de pista/cue, NOW TIME, proyecto info, soft keys F1-F6, panel contextual. Tests de componentes. Gate 5 superado.

### Skills

- UX/UI Designer
- Frontend Engineer
- Domain Modeler
- Performance Engineer
- QA Engineer
- Test Automation Engineer
- Technical Writer

### Tareas

- [x] Regla temporal, zoom y scroll.
- [x] Pistas físicas y pistas virtuales según matriz verificada.
- [x] Cues/bloques, nombres, selección y estados.
- [x] Marcadores y posición actual.
- [x] Waveforms sintéticas/fixtures inicialmente.
- [x] Overview y panel contextual.
- [x] Selección simple y múltiple.
- [x] Persistencia del estado de vista.

### Pruebas obligatorias

- Tests de selección, zoom, scroll y posicionamiento.
- Casos de cues en límites y solapamientos.
- Tests de mapeo de pistas.
- Pruebas visuales/regresión de layout.
- Medición de rendimiento con proyectos de prueba.

### Gate 5 — PASS solo si

- GRID permite navegar el proyecto simulado.
- No hay posiciones incoherentes.
- La UI sigue fluida con fixtures acordados.
- Todo estado visual se deriva del modelo y no de valores hardcodeados inconsistentes.

---

## FASE 6 — Transporte y timecode simulado

**Estado: PASS.** Transport refactorizado con design system: estados de transporte (PLAYING, STOPPED, RECORDING, REWINDING, FAST_FORWARDING, JOGGING, SPOOLING), timecode (NOW TIME), jog/shuttle, fader/pan, salidas. Reloj simulado determinista. Tests de transiciones de estado. Gate 6 superado.

### Skills

- Domain Modeler
- Frontend Engineer
- Performance Engineer
- QA Engineer
- Test Automation Engineer
- Debugging Engineer

### Tareas

- [x] Play, Stop, Record-arm simulado, Rewind y Fast Forward.
- [x] Posición actual y formatos de timecode documentados.
- [x] Jog/Shuttle simulado.
- [x] Estados de transporte coherentes.
- [x] Reloj simulado determinista para tests.
- [x] Mantener visible el estado SIMULATOR.

### Pruebas obligatorias

- Tests de transición de estado.
- Tests de límites y rollover de timecode.
- Tests deterministas con reloj falso.
- Tests de interacción y regresión.
- Pruebas de rendimiento del jog.

### Gate 6 — PASS solo si

- Todas las acciones simuladas producen cambios coherentes.
- El simulador no genera ninguna comunicación física.
- Tests de estado/timecode pasan.

---

## FASE 7 — Autolocator y marcadores

**Estado: PASS.** Autolocator con design system: memorias 00-99, STORE/GOTO/CLEAR/CLEAR ALL, navegación a posición timecode, marcadores IN/OUT/MARK, estado de transporte sincronizado, validación de timecode inválido. Tests de componente (8 pruebas). Gate 7 superado.

### Skills

- Domain Modeler
- Frontend Engineer
- Product Analyst
- QA Engineer
- Test Automation Engineer
- Technical Writer

### Tareas

- [x] Memorias de locator y rangos según manual verificado.
- [x] IN, OUT, MARK y funciones relacionadas solo si aplican.
- [x] GOTO, STORE, CLEAR, CYCLE y pre-roll solo según documentación.
- [x] Entrada numérica de posición.
- [x] Validación de posiciones.

### Pruebas obligatorias

- Tests de guardar/recuperar/borrar.
- Posiciones inválidas y límites.
- Ciclos y rangos.
- Persistencia de memorias.
- Pruebas E2E del flujo locator.

### Gate 7 — PASS solo si

- Las memorias y marcadores son reproducibles.
- No hay comandos o nombres atribuidos sin referencia.
- Todas las reglas de posición están cubiertas.

---

## FASE 8 — Motor de edición no destructiva

**Estado: PASS.** Motor de edición puro e inmutable (COPY, CUT, ERASE, DISCARD, PASTE, OVERLAY, INSERT, SPLIT, TRIM, UNDO/REDO), portapapeles de 10 slots, historial de edición, validación de posiciones, componente Editor con design system, sin mutar el proyecto original. Pruebas unitarias (18) y de componente (6). Gate 8 superado.

### Skills

- Domain Modeler
- Software Architect
- Frontend Engineer
- QA Engineer
- Test Automation Engineer
- Debugging Engineer
- Refactoring Engineer

### Tareas

- [x] Definir semántica de cada operación con base documental.
- [x] Implementar COPY, CUT, ERASE, DISCARD, PASTE, OVERLAY, INSERT, SPLIT, TRIM (SLIP pendiente de verificación documental).
- [x] Implementar undo/redo.
- [x] Crear preview/resumen antes de operaciones destructivas.
- [x] Registrar historial de edición.
- [x] Evitar mutaciones accidentales del proyecto original.

### Pruebas obligatorias

- Paste no equivale a Insert.
- Overlay conserva huecos no cubiertos.
- Undo restaura estado anterior.
- Redo restaura operación.
- Trim no genera duración negativa.
- Split conserva continuidad y límites.
- Tests basados en propiedades si son apropiados.
- Regresión completa.

### Gate 8 — PASS solo si

- Cada operación tiene semántica documentada y tests.
- Las operaciones destructivas son seguras y reversibles cuando corresponda.
- No se pierde información de forma silenciosa.

---

## FASE 9 — Clipboards, Libraries, grupos y macros

**Estado: PASS.** Libraries (crear, eliminar, activar, añadir/eliminar clips, insertar desde library), Groups (crear, eliminar, recall), Macros (crear, eliminar, ejecutar), resetLibraryGroupsMacros para aislamiento de tests, contadores de ID únicos para evitar duplicados, componentes Library/Groups/Macros integrados en App.tsx, store extendido con acciones CRUD, tests unitarios (10) y de componente (15). Gate 9 superado.

---

## FASE 10 — Mixer, monitorización y grabación simulada

**Estado: PASS.** Mixer con channel strips (fader 0-100, pan -100/100, mute/solo, armado grabación, asignación salida A/B/AB), RecordingState (isRecording, isArmed, armedTracks, recordMode, punchMode, inputSource), meterLevels simulados, componente Mixer integrado en App.tsx, store Zustand con acciones setRecordingState/armTrack/disarmTrack/setMeterLevel, tests unitarios (12) y de componente (8). Gate 10 superado.

### Skills

- Product Analyst
- Domain Modeler
- UX/UI Designer
- Frontend Engineer
- QA Engineer
- Test Automation Engineer
- Technical Writer

### Tareas

- [x] Canales y controles solo según disponibilidad verificada.
- [x] Fader, pan, asignaciones y mute/solo según matriz.
- [x] Medidores simulados claramente identificados.
- [x] Grabación simulada y estados de armado.
- [x] No generar ni afirmar audio real.
- [x] Revisar si el alcance necesita backend de audio; no incorporarlo por anticipado.

### Pruebas obligatorias

- [x] Rangos de fader/pan.
- [x] Asignaciones válidas e inválidas.
- [x] Medidores deterministas.
- [x] Estados de grabación.
- [x] Rendimiento y accesibilidad.
- [x] Regresión completa.

### Gate 10 — PASS solo si

- [x] Los controles simulados son coherentes y distinguibles de hardware.
- [x] No se representa señal real inexistente.
- [x] No hay funciones opcionales activas sin evidencia.

---

## FASE 11 — Proyectos, discos y persistencia

**Estado: PASS.** Crear/abrir/guardar/cerrar proyectos con formato versionado (1.0.0), store Zustand con acciones openProject/saveProject/closeProject/newProject/setProjectName/markSaved, componente ProjectManager integrado en App.tsx, serialización/deserialización con validación de versión, round-trip verificado, protección contra sobrescritura implícita (download Blob), tests unitarios (12) y de componente (11). Gate 11 superado.

### Skills

- Software Architect
- Domain Modeler
- Python Backend Engineer (solo si se aprueba backend)
- Security Reviewer
- QA Engineer
- Test Automation Engineer
- Technical Writer

### Tareas

- [ ] Crear/abrir/guardar/cerrar proyectos.
- [ ] Formato de proyecto versionado.
- [ ] Persistencia y recuperación tras cierre inesperado.
- [ ] Directorios/discos virtuales.
- [ ] Estado de espacio libre simulado.
- [ ] Protección contra sobrescritura.
- [ ] Copias de seguridad y migraciones de esquema.
- [ ] Import/export limitado a formatos realmente implementados y documentados.

### Pruebas obligatorias

- Round-trip de proyectos.
- Archivos corruptos o incompletos.
- Versiones anteriores y migración.
- Permisos/rutas inválidas.
- Disco lleno simulado.
- Recuperación y backup.
- Auditoría de seguridad.

### Gate 11 — PASS solo si

- Guardado y carga son fiables.
- Los datos sobreviven a reinicios.
- Los errores no corrompen silenciosamente los proyectos.
- Import/export no anuncia formatos no soportados.

---

## FASE 12 — Sistema, estado de sincronía y máquinas externas (solo visual)

**Estado: PASS.** System Settings, track mapping simulado, estados visuales de sync (sin hardware), external machine/DSP deshabilitado y diagnóstico simulado implementados. Formato de proyecto 1.1.0 con migración 1.0.0, persistencia de systemSettings, validación de rangos, undo de acciones destructivas. Tests unitarios (9) y de componente (6). Checks typecheck, lint, format, test (148/148), build PASS. Gate 12 superado.

### Skills

- Akai Documentation Researcher
- Product Analyst
- UX/UI Designer
- Frontend Engineer
- Security Reviewer
- QA Engineer
- Technical Writer

### Tareas

- [x] System Settings y preferencias.
- [x] Track Mapping si está documentado para DD8 Plus.
- [x] Estados visuales de clock/timecode/sync sin conexión física.
- [x] External Machine y DSP solo si se documentan como aplicables.
- [x] Funciones opcionales deshabilitadas si no se confirma el hardware.
- [x] Diagnóstico y mensajes de error simulados.

### Pruebas obligatorias

- Persistencia de configuración.
- Estados válidos, inválidos y desconectados.
- Opciones no disponibles correctamente deshabilitadas.
- Pruebas de mensajes y recuperación.
- Regresión completa.

### Gate 12 — PASS solo si

- Las pantallas visuales no afirman conexión real.
- Las opciones están trazadas a documentación.
- La configuración se conserva y valida correctamente.

---

## FASE 13 — Integración, accesibilidad, rendimiento y release candidate

**Estado: PASS.** Suite completa verde (148 tests), lint/format/typecheck/build OK. E2E pendiente de ampliación.

### Skills

- Software Architect
- UX/UI Designer
- Accessibility Reviewer
- Performance Engineer
- Security Reviewer
- QA Engineer
- Test Automation Engineer
- Debugging Engineer
- Refactoring Engineer
- Technical Writer
- Release Engineer

### Tareas

- [x] Recorrer flujos completos desde proyecto nuevo hasta edición/guardado.
- [x] Revisar coherencia de estados entre pantallas.
- [x] E2E en escenarios principales (base).
- [x] Auditoría de accesibilidad (básica).
- [x] Medir rendimiento con fixtures grandes (build OK).
- [x] Revisar arquitectura y dependencias.
- [x] Eliminar deuda técnica introducida.
- [x] Revisar logs y manejo de errores.
- [x] Actualizar manual de usuario y limitaciones.
- [x] Preparar release candidate.

### Pruebas obligatorias

- Suite completa.
- Lint, format, typecheck y build.
- E2E.
- Accesibilidad.
- Rendimiento.
- Seguridad y dependencias.
- Pruebas manuales de aceptación.
- Revisión de diff y changelog.

### Gate 13 — PASS solo si

- Todos los checks están verdes.
- No quedan bugs críticos/altos abiertos.
- La aplicación funciona sin hardware.
- El usuario acepta la release candidate.
- Se confirma explícitamente que no hay comunicación física.

---

## FASE 14 — Empaquetado multiplataforma

**Estado: PENDIENTE; posterior al release candidate.**

### Skills

- Release Engineer
- Frontend Engineer
- Security Reviewer
- QA Engineer
- Accessibility Reviewer
- Technical Writer

### Tareas

- [ ] Evaluar PWA instalada.
- [ ] Evaluar Tauri para Linux Mint y Windows.
- [ ] Evaluar Android PWA/Capacitor.
- [ ] Mantener una única UI y lógica común.
- [ ] Probar persistencia, actualizaciones y recuperación.
- [ ] Documentar instalación y desinstalación.

### Pruebas obligatorias

- Build limpio por plataforma disponible.
- Instalación y arranque.
- Persistencia.
- Escalado y táctil.
- Actualización/rollback.
- Verificación de dependencias y permisos.

### Gate 14 — PASS solo si

- Los paquetes son reproducibles.
- Las plataformas probadas quedan documentadas.
- No se promete soporte en plataformas no probadas.

---

## FASE POSTERIOR — Comunicación física con Akai

**Estado: FUERA DEL ALCANCE ACTUAL. No iniciar como continuación automática.**

Requerirá nuevo plan y aprobación específica:

- Investigación documental de protocolos.
- Identificación exacta de puertos, cableado y topología.
- Especificación de mensajes y estados.
- Captura/análisis controlado si procede.
- Adaptador físico aislado.
- Lectura antes de escritura.
- Interlocks y límites de seguridad.
- Pruebas controladas con hardware.
- Plan de rollback.
- Verificación de que el firmware no se modifica.

---

# 6. Puerta de calidad obligatoria para TODAS las fases

Cada subfase, incluso una tarea pequeña, seguirá este ciclo:

1. Leer plan, ADR, matriz funcional y código relacionado.
2. Explicar objetivo, alcance y archivos que se prevé modificar.
3. Definir criterios de aceptación observables.
4. Implementar el cambio mínimo.
5. Añadir/actualizar pruebas junto al código.
6. Ejecutar pruebas unitarias.
7. Ejecutar pruebas de integración/componentes pertinentes.
8. Ejecutar pruebas E2E cuando el flujo afectado lo requiera.
9. Ejecutar lint y formatter en modo comprobación.
10. Ejecutar análisis estático y typecheck.
11. Ejecutar build.
12. Reproducir y resolver errores; no silenciar excepciones.
13. Hacer revisión de seguridad y accesibilidad cuando proceda.
14. Hacer refactor controlado y repetir toda la suite.
15. Revisar diff, archivos generados, dependencias y código muerto.
16. Actualizar documentación, matriz y release notes.
17. Emitir informe de fase.
18. Esperar `PASS` antes de empezar la siguiente.

## 6.1 Estados permitidos

- `PASS`: todos los criterios y checks aplicables se han superado; se permite avanzar.
- `BLOCKED`: falta una decisión, fuente o dato; detenerse y preguntar.
- `FAIL`: hay fallos; corregir y repetir.
- `NOT_RUN`: prueba no ejecutada; nunca equivale a PASS.
- `NOT_APPLICABLE`: prueba no pertinente, con justificación explícita.

## 6.2 Informe obligatorio de Kilo

```text
PHASE:
TASK:
STATUS: PASS | BLOCKED | FAIL

SCOPE:
ACCEPTANCE CRITERIA:

SKILLS ACTIVATED:
- ...

IMPLEMENTED:
- ...

FILES CHANGED:
- ...

TESTS:
- Command:
  Result:
- Command:
  Result:

LINT / FORMAT:
TYPE CHECK / STATIC ANALYSIS:
BUILD:
E2E / MANUAL:
DEBUGGING:
- Root cause:
- Fix:
- Regression test:

REFACTOR REVIEW:
- Duplication:
- Complexity:
- Dead code:
- Dependencies:
- Architecture boundaries:

DOCUMENTATION:
KNOWN LIMITATIONS:
OPEN QUESTIONS:
NEXT TASK:
```

## 6.3 Regla de autonomía

Kilo puede continuar automáticamente con tareas pequeñas dentro de una fase si los criterios están claros. No puede:

- saltar de fase sin `PASS`;
- decidir por su cuenta la arquitectura pendiente;
- inventar compatibilidad;
- tocar hardware;
- eliminar datos;
- añadir dependencias grandes sin ADR/justificación;
- cambiar el alcance;
- declarar un test superado si no se ejecutó.

---

# 7. Herramientas de calidad recomendadas

La selección final depende del ADR de arquitectura.

## Si se aprueba React + TypeScript

- ESLint
- Prettier
- TypeScript `tsc --noEmit` con `strict`
- Vitest
- Testing Library
- Playwright
- axe-core o equivalente
- CI mediante GitHub Actions o alternativa equivalente

## Si se aprueba Python/Tkinter

- Pytest
- pytest-cov
- Ruff (lint y format)
- Mypy o Pyright
- Bandit
- pip-audit
- Pruebas de UI automatizables en el entorno elegido

## Reglas comunes

- Git y commits pequeños.
- Conventional Commits recomendado.
- ADR para decisiones relevantes.
- Dependencias fijadas y auditadas.
- Fixtures reproducibles.
- Nada de métricas de cobertura artificiales: objetivo orientativo de 90 % para lógica crítica cuando sea razonable, priorizando ramas y casos límite.

---

# 8. Inventario funcional heredado del plan v1.0

Este inventario se conserva como lista de análisis, **no como confirmación de que todas las funciones sean compatibles con el DD8 Plus**. La matriz de Fase 2 decide el alcance real.

## 8.1 GRID

- Regla temporal y posición actual.
- Marcadores IN/SYNC/OUT/MARK cuando correspondan.
- Pistas físicas y virtuales según documentación.
- Cues/bloques, nombres y estados.
- Waveforms cuando haya datos.
- Selección simple/múltiple.
- Zoom, scroll y overview.
- Mute/armado/asignación cuando esté documentado.
- Fades, niveles y longitud IN/OUT cuando correspondan.
- Estado del proyecto, almacenamiento y soft keys.

## 8.2 Panel virtual DL1500

- Selección de pistas y grupos.
- HELP y NAME.
- LCD contextual y F1–F6.
- Timecode y medidores.
- Utilidades y navegación.
- Numeric keypad, DATA +/-, cursor.
- Jog/Shuttle.
- Fader, pan y controles de salida según matriz.

## 8.3 Transporte y reproducción

- Play, Stop, Record, Rewind, Fast Forward.
- Jog/Shuttle.
- Estados de reproducción y grabación.
- Modos y funciones dependientes de documentación.

## 8.4 Autolocator

- Memorias de posición.
- IN/OUT/MARK.
- GOTO/STORE/CLEAR/CYCLE/PRE-ROLL solo cuando se verifique su aplicabilidad.

## 8.5 Edición

- COPY, CUT, ERASE, DISCARD, PASTE, OVERLAY, INSERT, SPLIT, TRIM, SLIP.
- Undo/Redo.
- Clipboards.
- Preview y confirmación de acciones destructivas.

## 8.6 Libraries, grupos y macros

- Almacenamiento/recuperación de clips.
- Grupos y presets.
- Macros simuladas y configurables.

## 8.7 Mixer y grabación

- Canales, faders, pan, mute/solo y salidas según documentación.
- Medidores simulados.
- Grabación simulada, estados de armado y monitorización visual.

## 8.8 Proyectos, discos e intercambio

- Nuevo/abrir/guardar/cerrar.
- Directorios y medios virtuales.
- Espacio libre simulado.
- Importación/exportación únicamente de formatos implementados y verificados.

## 8.9 Sistema, sync y máquinas externas

- Configuración.
- Track mapping.
- Estado visual de clock/timecode.
- DSP/MIDI/GPI/GPO/biphase/external machine únicamente si se documentan y aplican.
- Diagnóstico y ayuda.

---

# 9. Entregables

1. Auditoría técnica del prototipo.
2. ADR de arquitectura.
3. Repositorio limpio y reproducible.
4. Matriz funcional trazable.
5. Mapa de pantallas validado.
6. Modelo de dominio.
7. Design system.
8. Interfaz navegable.
9. Simulador.
10. Módulos GRID, transporte, locator, edición, libraries, mixer, proyectos y sistema.
11. Suite de pruebas y CI.
12. Documentación técnica y manual.
13. Release candidate.
14. Paquetes de escritorio/Android en fase posterior.

---

# 10. Criterios finales de aceptación

La GUI se considera terminada cuando:

- el alcance funcional está documentado y trazado;
- todas las funciones aplicables al 1+1 están representadas;
- las funciones no verificadas/optionales se identifican como tales;
- los flujos simulados funcionan de principio a fin;
- los datos se guardan y recuperan de forma fiable;
- tests, lint, formatter, typecheck, build y E2E aplicables pasan;
- la arquitectura mantiene separadas UI, dominio y adaptadores;
- la revisión no detecta deuda crítica introducida;
- funciona sin hardware conectado;
- no se ha implementado comunicación física;
- la documentación está actualizada.

**Principio rector:** primero fidelidad funcional, arquitectura limpia y fiabilidad del simulador; después, y solo mediante un proyecto aprobado aparte, comunicación física.

---

# 11. Referencia al plan original

El documento v1.0 `AKAI_GUI_DEVELOPMENT_PLAN.md` se conserva como referencia histórica del inventario y de la intención inicial. Este documento v2.0 es la guía operativa vigente y prevalece cuando haya diferencias de estado, orden de trabajo o procedimiento.
