# Proyecto Akai 1+1 --- Plan maestro de diseño y desarrollo de la interfaz gráfica

**Documento:** `AKAI_GUI_DEVELOPMENT_PLAN.md`\
**Versión:** 1.0\
**Fecha:** 27-12-2026\
**Alcance de hardware:** 1 × Akai DD8 Plus + 1 × Akai DL1500\
**Estado:** Especificación de desarrollo previa a la programación y a la
sincronización física

------------------------------------------------------------------------

## 0. Propósito y reglas no negociables

Este documento define el diseño, la arquitectura y el proceso de
desarrollo de una interfaz gráfica moderna inspirada en el lenguaje
operativo del Akai DL1500, que represente las funciones del conjunto DD8
Plus + DL1500.

La aplicación debe conservar la lógica de trabajo original ---GRID,
pistas, cues, transporte, edición, localización, mezcla, proyectos,
discos y configuración--- y ofrecer una presentación actual, clara y
adaptable a ordenador y pantalla táctil.

### 0.1 Objetivos

1. Reproducir de forma ordenada las funciones originales del DL1500 que
    sean pertinentes para el DD8 Plus.
2. Incluir las funciones específicas del DD8 Plus, aunque no estén
    presentes en el controlador DL1500.
3. Separar funciones confirmadas, funciones dependientes de opciones y
    funciones no aplicables.
4. Construir primero una aplicación navegable y un simulador, sin
    enviar órdenes al hardware.
5. Validar cada módulo con pruebas automáticas y manuales antes de
    continuar.
6. Preparar una arquitectura que permita añadir posteriormente el
    adaptador de comunicación con el Akai, sin reescribir la interfaz.
7. Mantener el firmware original intacto.
8. Permitir un desarrollo parcialmente autónomo mediante un agente de
    programación con tareas pequeñas, criterios de aceptación y puertas
    de calidad obligatorias.

### 0.2 Reglas no negociables

- **No sincronizar todavía.** Ningún módulo de esta etapa debe
    comunicarse físicamente con el DD8 Plus o DL1500.
- **No inventar protocolos.** No se implementarán comandos AKAINET,
    seriales, MIDI o SCSI hasta documentarlos y validarlos en una fase
    independiente.
- **No inventar prestaciones.** Una función descrita para DD1500/DR16
    no se dará por disponible en DD8 Plus sin comprobarlo.
- **No confundir representación con ejecución.** Un botón simulado no
    puede presentarse como una función real del hardware.
- **No avanzar con pruebas fallidas.** Cada fase termina únicamente
    cuando supera su puerta de calidad.
- **No hacer grandes reescrituras sin necesidad.** Cambios pequeños,
    revisables y con pruebas.
- **No borrar comportamiento existente para simplificar.**
    Refactorizar preservando contratos y cobertura.
- **No introducir dependencias sin justificación.** Priorizar
    soluciones ligeras, mantenibles y compatibles con el equipo de
    desarrollo.
- **Toda acción destructiva exige confirmación** y, cuando proceda,
    posibilidad de deshacer.
- **Toda decisión técnica relevante se registra** en `docs/decisions/`
    como ADR (Architecture Decision Record).

------------------------------------------------------------------------

## 1. Fuentes funcionales y método de verificación

### 1.1 Documentación de referencia

La especificación funcional debe construirse a partir de los manuales
completos, no solo de capturas, resúmenes o páginas aisladas:

- Akai DD8 Plus Operator's Manual, versión 2.20, septiembre de 1998.
- Akai DD1500 / DL1500 Operation Manual, versión 2.00, marzo de 1996.
- Manuales o suplementos de opciones instaladas, únicamente cuando se
    confirme que el hardware correspondiente existe en nuestra unidad.

Referencias de consulta localizadas:

- DD8 Plus:
    <https://retronik.silicium.org/DOCUMENTS/Audiovideo/Akai/Akai-DD-8-Plus-Owners-Manual.pdf>
- DL1500 / DD1500:
    <https://docfish.ru/sites/default/files/akai_dd1500_manual_v2.pdf>

Los enlaces son fuentes de trabajo. Antes de congelar el inventario
funcional, se debe comprobar la versión, leer las secciones completas y
anotar páginas concretas.

### 1.2 Clasificación obligatoria de cada función

Cada función tendrá una de estas etiquetas:

Etiqueta                            Significado
-----------------------------------------------------------------------

  `DD8_CONFIRMED`                     Documentada para el DD8 Plus.

  `DL1500_UI_CONFIRMED`               Control o pantalla documentada en
                                      el DL1500.

  `COMMON_CONFIRMED`                  Función y comportamiento
                                      documentados en ambos contextos.

  `OPTIONAL_HARDWARE`                 Depende de una tarjeta, interfaz o
                                      accesorio opcional.

  `EXTERNAL_SYSTEM`                   Depende de una máquina o sistema
                                      externo.

  `NOT_APPLICABLE`                    No corresponde al conjunto 1+1
                                      confirmado.

`UNVERIFIED`                        Aún no se ha verificado en el
                                      manual o en el equipo
  -----------------------------------------------------------------------

No se habilitará una función real por el mero hecho de aparecer en el
manual de otro modelo.

### 1.3 Matriz de trazabilidad

Crear `docs/functional-matrix.csv` con estas columnas:

`id,category,function_name,manual,manual_version,page,hardware_scope,availability,description,ui_location,command_model,implementation_status,test_id,notes`

Cada control, pantalla y acción de la interfaz debe poder rastrearse
hasta una entrada de esta matriz.

------------------------------------------------------------------------

## 2. Visión de producto y principios de interfaz

### 2.1 Dirección visual

La aplicación será una reinterpretación contemporánea del lenguaje Akai,
no una copia literal de una pantalla CRT de los años noventa.

Características:

- Fondo carbón/grafito.
- Paneles en distintos niveles de gris.
- Verde apagado para selección y reproducción.
- Rojo reservado para grabación y operaciones peligrosas.
- Ámbar para sincronía, avisos y estados de atención.
- Tipografía monoespaciada para timecode, valores y datos técnicos.
- Tipografía sans-serif para navegación y textos explicativos.
- Controles inspirados en hardware: botones físicos, teclas de
    función, faders, medidores y jog wheel.
- Contraste suficiente para estudio con poca iluminación.
- Objetivos táctiles amplios, sin sacrificar densidad de información
    en escritorio.
- Animaciones discretas y desactivables; ninguna animación debe
    ocultar un estado operativo.

### 2.2 Principios de interacción

1. El GRID será la pantalla central y el punto de retorno principal.
2. El transporte y el estado del sistema permanecerán visibles.
3. Los controles contextuales mostrarán claramente su función actual.
4. Los controles inspirados en teclas físicas conservarán nombres
    reconocibles del Akai.
5. Las operaciones con efectos sobre el proyecto mostrarán una vista
    previa o resumen cuando sea posible.
6. Los cambios no confirmados se distinguirán de los cambios aplicados.
7. El sistema ofrecerá ayuda contextual.
8. Los estados de conexión serán explícitos: `SIMULATOR`,
    `DISCONNECTED`, `CONNECTED`, `ERROR` y `UNSUPPORTED`.
9. No se mostrarán medidores reales si solo hay datos simulados.
10. La interfaz será usable con ratón, teclado y pantalla táctil.

### 2.3 Modos de funcionamiento

- **Design/Simulator Mode:** modo predeterminado durante el
    desarrollo. Todo funciona sobre datos de prueba.
- **Offline Project Mode:** gestión y edición de modelos de proyecto
    locales, sin hardware.
- **Hardware Mode:** reservado para una fase futura; solo aparecerá
    cuando el adaptador esté implementado y validado.
- **Read-only/Inspection Mode:** modo futuro para consultar estado sin
    permitir cambios.

------------------------------------------------------------------------

## 3. Inventario funcional que debe cubrir la interfaz

Este inventario es el alcance funcional de diseño. La matriz documental
decidirá la disponibilidad final de cada elemento en el DD8 Plus.

## 3.1 Pantalla principal GRID

Diseñar una pantalla principal con:

- Regla temporal horizontal.
- Indicador de posición actual (`NOW TIME`).
- Marcadores `IN`, `SYNC`, `OUT` y `MARK` cuando correspondan.
- Ocho pistas de reproducción físicas visibles.
- Soporte de proyectos con pistas virtuales y mapeo de pistas, según
    DD8 Plus.
- Nombre, número y estado de cada pista.
- Cues/bloques de audio.
- Representación de waveform cuando haya datos disponibles.
- Selección de pista, cue y selección múltiple.
- Zoom horizontal y vertical.
- Scroll temporal.
- Vista global/overview.
- Estados de mute/selección/armado según disponibilidad documentada.
- Indicadores de salida y asignación.
- Fades, niveles y nombres de cue cuando correspondan.
- Información del proyecto activo.
- Estado de almacenamiento.
- Panel contextual de soft keys.
- Panel de información y mensajes del sistema.
- Visualización de IN/OUT length.
- Vista de edición y vista de reproducción.

La primera versión puede representar formas de onda sintéticas o de
fixtures. No debe analizar audio real todavía.

## 3.2 Panel físico virtual del DL1500

Recrear conceptualmente las secciones del controlador original:

### Zona superior

- Teclas de selección de pistas.
- Teclas `GROUP` para almacenar y recuperar combinaciones.
- `HELP`.
- `NAME`.
- LCD contextual.
- Seis teclas soft-key `F1–F6`.
- Display de timecode.
- Medidores de 20 segmentos.
- Selección de fuente de medidores cuando esté documentada.
- Indicadores de MIX A / MIX B y niveles.

### Zona principal

- Teclas de utilidades.
- `DISK DIRECTORY`.
- `SYSTEM`.
- `EXT. MACHINE`.
- `DSP`.
- `MIXER`.
- `SAVE`.
- `LOAD`.
- `DIRECTORY`.
- `SHIFT` y funciones secundarias.
- Cursor y navegación.
- Teclado numérico.
- DATA +/-.
- Entrada de timecode y valores.
- `NAME` y edición de nombres.

### Zona inferior

- Autolocator.
- Transporte.
- Teclas de reproducción de edición.
- Jog/Shuttle.
- Cursor/zoom.
- Fader de nivel.
- Control PAN.
- `ENABLE`.
- `OUT A` / `OUT B`.
- `LINE OUT`.
- `HEADPHONES`.

La interfaz moderna podrá distribuir estos controles en paneles, pero el
mapa de funciones y sus equivalencias debe conservarse.

## 3.3 Transporte y reproducción

Diseñar y modelar, sujeto a verificación:

- PLAY.
- STOP.
- RECORD.
- REWIND.
- FAST FORWARD.
- PLAY TO.
- PLAY FROM.
- PLAY OVER.
- PLAY LAST.
- PLAY IN TO OUT.
- LAST.
- CYCLE.
- Reverse Play, si corresponde al modo del DD8.
- JOG.
- SHUTTLE/SPOOL.
- Play/stop por selección.
- Estados de transporte.
- Velocidad de jog/shuttle.
- Reproducción desde y hasta puntos de edición.
- Reproducción en ciclo entre IN y OUT.
- Estado de grabación y protección contra activación accidental.

Separar en el modelo de dominio los comandos del DL1500 y las funciones
de transporte documentadas en el DD8 Plus. No asumir que dos botones con
nombres similares son idénticos.

## 3.4 Autolocator

Diseñar:

- Memorias numeradas 00--99.
- Grabación/recuperación de memorias.
- `STORE`.
- `GOTO`.
- `STORE NEXT`.
- `IN`.
- `OUT`.
- `MARK` o `SYNC`, según el contexto y manual.
- `START`.
- `END`.
- Entrada directa de timecode.
- Lista de memorias.
- Nombre y comentario de memoria.
- Búsqueda y orden.
- Navegación a cue anterior/siguiente.
- Indicador de posición actual.
- `AUTO LOCATE`.
- `REHEARSE`.
- `CYCLE`.
- `PRE-ROLL`.
- `EXT. TIME`.
- `OFFSET`.
- `GRAB TIME`.
- Controles de localización especiales.

Importante: el DL1500 y el DD8 Plus pueden diferir en nombres, número de
puntos y comportamiento. La UI debe mostrar la unión de funciones
verificadas, no sumar memorias de sistemas distintos de forma
arbitraria.

## 3.5 Edición de cues y audio

Diseñar herramientas y estados para:

- Seleccionar cue.
- Seleccionar varios cues.
- Seleccionar pista.
- Seleccionar varias pistas.
- COPY.
- CUT.
- ERASE.
- DISCARD.
- PASTE.
- OVERLAY.
- INSERT.
- SPLIT.
- TRIM.
- EDIT CUE.
- SLIP.
- ORIGINAL.
- IN → NOW.
- OUT → NOW.
- UNDO.
- REDO.
- EXECUTE.
- EXIT.
- Ajuste de límites IN/OUT.
- Ajuste de fades.
- Edición de nivel de cue.
- Trim Pre / Trim Post si está documentado.
- Slip In / Slip Out / Slip Cue / Slip Track si están documentados.
- NUDGE y ajuste de valor.
- Edición por clipboard.
- Edición desde Library.
- Visualización de selección antes de confirmar.
- Confirmación de acciones destructivas.
- Historial de operaciones.

Definir con precisión las diferencias semánticas entre PASTE, OVERLAY e
INSERT. No deben compartir una implementación genérica que pierda sus
diferencias.

## 3.6 Clipboards y Libraries

### Clipboards

- Diez slots si la documentación del DL1500 confirma esa capacidad.
- Estado vacío/ocupado.
- Nombre y origen del contenido.
- Copiar/cortar.
- Recuperar/pegar.
- Vista previa de contenido.
- Limpiar slot con confirmación.

### Libraries

- Crear/abrir/cerrar biblioteca.
- Navegar clips.
- Crear, renombrar y borrar entradas según comportamiento original.
- Copiar/cortar clips a biblioteca.
- Insertar o superponer desde biblioteca.
- Consultar duración, pista, posición y metadatos.
- Gestión de biblioteca y disco asociado.
- Mensajes de biblioteca no disponible o disco incorrecto.

## 3.7 Mezclador y monitorización

Diseñar panel de mezcla con:

- Fader de nivel.
- Pan pot.
- Nivel por pista.
- Nivel de cue cuando corresponda.
- Medidores por pista.
- Medidores de entrada.
- Medidores de salida.
- Medidores de MIX A y MIX B.
- Asignación de salidas A/B/AB si está documentada.
- Control de monitorización.
- `OUT A`.
- `OUT B`.
- `LINE OUT`.
- `HEADPHONES`.
- `ENABLE`.
- Estado de señal.
- Indicadores de clipping/peak si los datos existen.
- Modo de monitorización y fuente de medidor.

Separar controles del mezclador lógico del proyecto de controles de
volumen físico del DL1500. No afirmar que mover un control virtual
modifica una salida física mientras el adaptador no exista.

## 3.8 Grabación

Diseñar las pantallas y flujos para:

- Selección de pista(s) de grabación.
- Armado/desarmado.
- Selección de entradas.
- Asignación entrada/pista.
- Monitorización de entrada.
- Nivel de grabación.
- Estado de grabación.
- Grabación normal.
- Punch-in.
- Auto-punch.
- Rehearse.
- Pre-roll.
- Grabación por regiones IN/OUT.
- Grabación referenciada a tiempo externo.
- Mensajes de disco lleno, pista no disponible y proyecto protegido.
- Protección contra grabación accidental.
- Confirmación y recuperación ante interrupciones.

La simulación no generará ni sobrescribirá archivos de audio reales.

## 3.9 Gestión de proyectos

- New Project.
- Load Project.
- Save Project.
- Save As.
- Project Name.
- Project Type.
- Project Information.
- Proyectos recientes.
- Directorio de proyecto.
- Estado de guardado.
- Guardado de ajustes con proyecto.
- Carga de ajustes.
- Gestión de proyectos por disco.
- Mensajes de incompatibilidad y disco no válido.

Tipos de proyecto y formatos de intercambio deben proceder del manual
DD8 Plus y estar sujetos a formato de disco y condiciones documentadas.

## 3.10 Discos y directorios

- Disk Setup.
- Disk Directory.
- Selección de unidad por SCSI ID.
- Información de unidad.
- Listado de proyectos y ficheros.
- Espacio disponible.
- Identificación de disco y formato.
- Navegación por directorios.
- Formateo, solo como función representada y deshabilitada hasta
    validar riesgos.
- Mensajes de disco no preparado, no reconocido, lleno o protegido.
- Unidades internas/externas según el hardware real.
- Información de almacenamiento Adtron, sin asumir compatibilidad de
    medios todavía.

## 3.11 Importación y exportación

Representar, si el manual y el formato de disco lo permiten:

- Import Project.
- Import OMF.
- Importación de EDL, cuando proceda.
- Export Project.
- Export Akai.
- Akai → Fairlight.
- Pro Tools 4.
- Pro Tools 24.
- Selección de disco destino.
- Selección de formato.
- Configuración de handles.
- Estimación de espacio.
- Progreso.
- Registro de resultado y errores.
- Validación de formato del disco de destino.

No prometer compatibilidad con sistemas externos por el mero hecho de
mostrar una opción de exportación. La operación real requiere pruebas
con archivos de ejemplo y medios apropiados.

## 3.12 Configuración de sistema

Crear árbol de configuración por páginas, siguiendo la organización
original:

- System Settings.
- Parámetros de audio y reloj.
- Frecuencia de muestreo y resolución, dentro de las opciones reales.
- Clock source.
- Word clock.
- Timecode.
- Timecode receive/transmit cuando proceda.
- Offset.
- Track Mapping.
- Guardar ajustes en Flash ROM / con proyecto, si corresponde.
- Load Settings.
- Clear/Reset Settings.
- Display settings.
- Waveform display.
- Cue names.
- Fades.
- Levels.
- Magnification.
- Auto Zoom.
- Configuración de entradas/salidas.
- Remote/AKAINET.
- MIDI.
- External Machine.
- DSP.
- GPI/GPO, solo si está confirmado.
- Estado de opciones instaladas.

No se presentarán páginas opcionales como operativas hasta confirmar
tarjetas y licencias instaladas.

## 3.13 Sincronización --- solo diseño visual en esta etapa

Diseñar paneles de estado y configuración, sin conexión física:

- Word Clock.
- External Timecode.
- Timecode receive.
- Timecode transmit, si está disponible.
- Fuente de sincronía.
- Frecuencia.
- Estado lock/unlock.
- Indicador de pérdida de señal.
- Offset.
- Biphase receiver/generator si la opción existe.
- Resync.
- Ext. Time.
- Estado de flywheel cuando corresponda.
- Registro de incidencias de sincronía.

La fase de sincronización física queda fuera del alcance de este plan de
interfaz y tendrá su propio documento de protocolo, cableado, seguridad
y pruebas.

## 3.14 Control de máquinas externas

Diseñar sección para funciones documentadas:

- External Machine Setup.
- Selección de máquina.
- Asignación de controles.
- RS422 si existe la opción física.
- VTR control si corresponde.
- Auto Conform.
- EDL import.
- Biphase.
- Estados de máquina externa.
- Errores y pérdida de comunicación.

Mantener todo deshabilitado o simulado hasta confirmar la disponibilidad
del hardware opcional.

## 3.15 Macros, grupos y personalización

- USER KEYS.
- USER KEY SET.
- MACRO SET.
- MACRO REC.
- Grabación de secuencias de acciones.
- Lista de macros.
- Edición y renombrado.
- Confirmación de macros destructivas.
- GROUP STORE.
- GROUP RECALL.
- Hasta cinco grupos si así lo confirma el manual.
- Selección ALL/CLEAR.
- HELP contextual.
- NAME.
- Preferencias de usuario.
- Atajos de teclado.
- Perfiles de disposición de paneles.

Las macros tendrán un modelo de permisos: lectura, navegación, edición
no destructiva y edición destructiva. Las acciones peligrosas no se
ejecutarán sin confirmación configurable.

## 3.16 Mensajes, ayuda y diagnóstico

- LCD/soft-key contextual.
- Mensajes del sistema.
- Ayuda por control.
- Registro de actividad.
- Historial de comandos simulados.
- Diagnóstico de estado.
- Mensajes de error comprensibles.
- Identificador técnico de error.
- Exportación de log.
- Estado de componentes y adaptadores.
- Versión de aplicación y configuración.

## 3.17 Funciones físicas y controles de panel que deben quedar inventariados

Además de las pantallas, documentar cada control físico del DL1500 y su
equivalencia gráfica:

- Track keys.
- Group keys.
- Help.
- Name.
- LCD.
- Soft keys F1--F6.
- Timecode display.
- Meter bank.
- Utility keys.
- Shift.
- Autolocator keys.
- Transport keys.
- Edit keys.
- Numeric keypad.
- Data +/-.
- Cursor keys.
- Jog/Shuttle wheel.
- Level fader.
- Pan control.
- Enable.
- Out A / Out B.
- Line Out level.
- Headphone level.

Documentar también el panel frontal del DD8 Plus cuando una función
dependa de él: modos de proyecto, track keys, soft keys, indicadores de
Word Clock/Timecode, panel enable/disable, transportes y controles de
grabación.

------------------------------------------------------------------------

## 4. Arquitectura de software

## 4.1 Principio de separación

La UI no hablará directamente con el hardware. Toda acción pasa por:

`UI → Application Use Case → Domain Model → Port/Interface → Adapter`

En esta etapa, el adaptador conectado será un simulador. El adaptador
Akai real se desarrollará después.

## 4.2 Arquitectura propuesta

### Frontend

- React.
- TypeScript en modo `strict`.
- Vite.
- CSS Modules o una estrategia CSS consistente.
- Zustand para estado de interfaz y estado de sesión cuando sea
    apropiado.
- SVG/Canvas para timeline, cues, waveforms y meters.
- React Router o navegación equivalente si el tamaño de la aplicación
    lo justifica.
- Vitest + Testing Library.
- Playwright para pruebas end-to-end.

### Backend local

- Python 3.12 o versión compatible fijada en el entorno.
- FastAPI solo cuando se necesite API local.
- Pydantic para validación de esquemas.
- SQLite para persistencia local cuando el modelo esté estabilizado.
- Pytest.
- Ruff.
- Mypy o Pyright para análisis de tipos.
- Bandit para comprobaciones básicas de seguridad.
- pip-audit para vulnerabilidades de dependencias.

### Empaquetado y despliegue

Primera entrega: aplicación web local/PWA adaptable.

Después de validar la UI: - Desktop: estudiar Tauri para Linux y
Windows. - Android: estudiar Capacitor o PWA instalada, según
necesidades de acceso a periféricos. - No mantener tres implementaciones
independientes. Una UI común y adaptadores de plataforma.

### Decisión de rendimiento

El equipo de desarrollo es modesto y no dispone de GPU dedicada. La
aplicación debe funcionar sin IA local ni aceleración GPU obligatoria.
Evitar librerías gráficas pesadas y renderizados completos en cada
movimiento de fader o jog.

## 4.3 Módulos de código

Estructura propuesta:

``` text
akai-control/
├── apps/
│   ├── web/
│   │   ├── src/
│   │   │   ├── app/
│   │   │   ├── routes/
│   │   │   ├── components/
│   │   │   ├── features/
│   │   │   │   ├── grid/
│   │   │   │   ├── transport/
│   │   │   │   ├── autolocator/
│   │   │   │   ├── editing/
│   │   │   │   ├── clipboard/
│   │   │   │   ├── library/
│   │   │   │   ├── mixer/
│   │   │   │   ├── recording/
│   │   │   │   ├── projects/
│   │   │   │   ├── disks/
│   │   │   │   ├── import-export/
│   │   │   │   ├── system/
│   │   │   │   ├── sync-status/
│   │   │   │   ├── external-machines/
│   │   │   │   ├── macros/
│   │   │   │   └── diagnostics/
│   │   │   ├── domain/
│   │   │   ├── services/
│   │   │   ├── adapters/
│   │   │   ├── stores/
│   │   │   ├── styles/
│   │   │   └── test/
│   │   └── package.json
│   └── desktop/                  # fase posterior
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── domain/
│   │   ├── application/
│   │   ├── infrastructure/
│   │   ├── adapters/
│   │   │   └── simulator/
│   │   └── main.py
│   └── tests/
├── docs/
│   ├── decisions/
│   ├── functional-matrix.csv
│   ├── screen-map.md
│   ├── data-model.md
│   ├── test-plan.md
│   ├── release-notes.md
│   └── known-limitations.md
├── scripts/
├── .github/workflows/
├── pyproject.toml
├── README.md
└── AGENTS.md
```

La estructura puede ajustarse al iniciar el repositorio, pero no se
deben mezclar componentes visuales, reglas de dominio y comunicación de
hardware.

## 4.4 Modelo de dominio mínimo

Entidades iniciales:

- `Project`
- `ProjectFormat`
- `Disk`
- `Track`
- `VirtualTrack`
- `TrackMapping`
- `Cue`
- `TimePosition`
- `TimecodeFormat`
- `Marker`
- `LocatorMemory`
- `ClipboardSlot`
- `Library`
- `LibraryClip`
- `EditOperation`
- `EditHistoryEntry`
- `MixerChannel`
- `OutputAssignment`
- `RecordingState`
- `TransportState`
- `SystemSettings`
- `HardwareCapabilities`
- `DeviceStatus`
- `Macro`
- `GroupPreset`
- `DiagnosticEvent`

Las posiciones temporales se almacenarán con una representación exacta
(frames/ticks y formato de timecode), evitando depender de floats para
cálculos de edición.

## 4.5 Contratos de adaptadores

Definir interfaces abstractas, sin implementar todavía protocolos
reales:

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

Implementación inicial: - `SimulatorAdapter`

Implementación futura: - `AkaiHardwareAdapter`, únicamente después de
investigación de protocolo y pruebas controladas.

------------------------------------------------------------------------

## 5. Skills y perfiles de agente necesarios

El desarrollo autónomo requiere un agente que pueda leer el repositorio,
editar varios archivos, ejecutar terminal, interpretar fallos y
detenerse ante decisiones no documentadas.

### 5.1 Skills principales

  -----------------------------------------------------------------------
  Skill / perfil                      Responsabilidad
  ----------------------------------- -----------------------------------
  Product Analyst                     Convertir manuales en requisitos
                                      trazables.

  Technical Writer                    Mantener documentación, decisiones
                                      y manual de usuario.

  UX/UI Designer                      Diseñar flujo, jerarquía,
                                      accesibilidad y lenguaje visual
                                      Akai.

  Frontend Engineer                   React, TypeScript, componentes y
                                      responsive UI.

  Python Backend Engineer             API local, dominio y persistencia.

  Domain Modeler                      Modelar cues, tracks, timecode y
                                      operaciones sin ambigüedades.

  QA Engineer                         Diseñar pruebas unitarias,
                                      integración y aceptación.

  Debugging Engineer                  Diagnosticar fallos y corregirlos
                                      sin introducir regresiones.

  Refactoring Engineer                Simplificar y mantener módulos
                                      cohesionados.

  Accessibility Reviewer              Contraste, teclado, foco y
                                      objetivos táctiles.

  Security Reviewer                   Dependencias, validación, permisos
                                      y acciones destructivas.

  Release Engineer                    CI, empaquetado, versiones y
                                      artefactos.

Akai Documentation Researcher       Contrastar manuales DD8 Plus y
                                      DL1500 y registrar páginas
  -----------------------------------------------------------------------

### 5.2 Herramientas de calidad

Frontend: - ESLint. - Prettier. - TypeScript `tsc --noEmit`. - Vitest. -
Testing Library. - Playwright. - axe-core o comprobaciones de
accesibilidad equivalentes.

Python: - Ruff (lint y format). - Pytest. - Mypy o Pyright. -
Coverage. - Bandit. - pip-audit.

Proyecto: - Git. - GitHub Actions o CI equivalente. - Conventional
Commits. - Dependabot/Renovate opcional. - ADRs para decisiones
arquitectónicas.

### 5.3 Skill de agente autónomo

Crear `AGENTS.md` en la raíz con instrucciones permanentes:

- Leer el documento maestro antes de modificar código.
- Leer el README, ADRs y matriz funcional.
- Trabajar únicamente en la fase asignada.
- No implementar sincronización ni protocolos físicos.
- No asumir funciones no verificadas.
- Antes de editar, explicar brevemente objetivo y archivos afectados.
- Implementar cambios pequeños.
- Añadir pruebas junto al código.
- Ejecutar todos los checks pertinentes.
- Corregir fallos y repetir checks.
- Revisar diff y buscar código duplicado, dead code, complejidad
    excesiva y dependencias innecesarias.
- Actualizar documentación y matriz.
- Crear commit solo si se ha autorizado o si la política del
    repositorio lo permite.
- Si una decisión depende de un dato físico/documental ausente,
    detenerse y solicitarlo; no inventarlo.
- No declarar una fase terminada con pruebas omitidas o fallidas.

------------------------------------------------------------------------

## 6. Proceso autónomo por fases con puertas de calidad

### 6.1 Ciclo obligatorio para cada tarea

Cada tarea seguirá este ciclo:

1. **Leer contexto:** requisitos, manual, matriz funcional, código y
    ADRs.
2. **Planificar:** definir resultado, archivos previstos y criterios de
    aceptación.
3. **Implementar:** cambios pequeños, tipados y modulares.
4. **Pruebas unitarias:** cubrir la lógica nueva y los casos límite.
5. **Pruebas de integración:** verificar contratos entre módulos.
6. **Lint y formato:** ejecutar ESLint/Ruff y Prettier/Ruff format.
7. **Análisis de tipos:** TypeScript strict y Mypy/Pyright cuando
    corresponda.
8. **Debug:** reproducir fallos, revisar consola, logs y trazas;
    corregir causa raíz.
9. **Refactor:** eliminar duplicación, simplificar funciones y separar
    responsabilidades sin alterar comportamiento.
10. **Regresión:** volver a ejecutar la suite relevante completa.
11. **Revisión del diff:** buscar secretos, código muerto, TODOs sin
    registrar, errores de accesibilidad y dependencias innecesarias.
12. **Documentar:** actualizar matriz funcional, documentación y
    limitaciones.
13. **Informe de cierre:** resultado, pruebas ejecutadas, cobertura,
    riesgos y archivos modificados.

### 6.2 Puerta de calidad (Definition of Done)

Una tarea solo puede cerrarse si:

- Todos los criterios de aceptación están cumplidos.
- Tests relevantes pasan.
- Lint pasa sin errores.
- Formato pasa.
- Type check pasa.
- No quedan errores de consola relevantes.
- No hay regresiones conocidas.
- Las funciones nuevas tienen pruebas.
- El diff está revisado.
- La documentación está actualizada.
- Las limitaciones están declaradas.

No se acepta como cierre: "funciona en mi pantalla", "parece correcto" o
"lo revisaremos luego".

### 6.3 Política ante fallos

Si un check falla:

1. No avanzar a la fase siguiente.
2. Guardar la salida completa del comando.
3. Identificar la causa raíz.
4. Corregir el problema con el cambio mínimo.
5. Añadir una prueba que evite la repetición.
6. Repetir el check fallido.
7. Ejecutar regresión completa de la fase.
8. Registrar el resultado.

Si el agente entra en un bucle de correcciones, debe detenerse después
de tres intentos sustancialmente distintos y emitir un informe de
bloqueo con evidencias, no ocultar el error.

### 6.4 Pipeline mínimo por commit

Frontend:

``` bash
npm run lint
npm run format:check
npm run typecheck
npm run test -- --run
npm run build
```

Backend:

``` bash
ruff check .
ruff format --check .
mypy backend/app
pytest -q
```

Checks adicionales antes de integrar:

``` bash
bandit -r backend/app
pip-audit
```

Los scripts exactos se definirán en `package.json` y `pyproject.toml`.
No se copiarán comandos que no estén configurados.

### 6.5 CI

Cada pull request debe ejecutar:

- Instalación reproducible.
- Lint.
- Formato.
- Type check.
- Tests frontend.
- Tests backend.
- Build frontend.
- Cobertura.
- Auditoría básica de dependencias.
- Pruebas Playwright esenciales en fases posteriores.

La rama principal no aceptará una integración con checks rojos.

------------------------------------------------------------------------

## 7. Roadmap detallado, paso a paso

Cada paso es una unidad cerrada. El agente no debe comenzar el siguiente
hasta recibir un estado `PASS`.

### Fase 0 --- Preparación y auditoría documental

**Objetivo:** establecer una base fiable.

Tareas: 1. Crear repositorio y estructura. 2. Incorporar este documento
y `AGENTS.md`. 3. Reunir los manuales completos. 4. Extraer índice y
secciones relevantes. 5. Crear matriz funcional. 6. Marcar cada función
por disponibilidad. 7. Identificar diferencias DL1500/DD8 Plus. 8.
Registrar funciones opcionales y no verificadas. 9. Crear ADR iniciales.

Pruebas: - Revisar que cada función del inventario tenga referencia o
etiqueta `UNVERIFIED`. - Revisar que no existan funciones inventadas
como confirmadas.

**Gate:** matriz revisada y sin afirmaciones no trazables.

### Fase 1 --- Design system y estructura visual

**Estado: PASS (completada en Fase 4 del plan v2.0 — AKAI_GUI_EXECUTION_PLAN.md, 28-12-2026)**

Tareas: 1. Definir paleta, tipografía, escala de espacios y radios. 2.
Definir botones, toggles, faders, medidores, tabs, paneles y diálogos.
3. Definir estados disabled, active, selected, warning y error. 4.
Diseñar layout desktop. 5. Diseñar layout táctil. 6. Implementar
navegación base. 7. Crear página de diagnóstico y modo simulador.

Pruebas: - Componentes visuales. - Navegación. - Responsive. -
Accesibilidad básica. - Capturas visuales de referencia.

**Gate:** sistema visual coherente, responsive y sin errores de calidad.

### Fase 2 --- GRID y visualización de proyecto

**Estado: PASS (completada en Fase 5 del plan v2.0 — AKAI_GUI_EXECUTION_PLAN.md, 28-12-2026)**

Tareas: 1. Modelo de Project/Track/Cue. 2. Timeline. 3. Ocho pistas
visibles. 4. Cues sintéticos. 5. Selección de pista y cue. 6. Zoom y
scroll. 7. Marcadores IN/SYNC/OUT/MARK. 8. NOW TIME. 9. Panel contextual
F1--F6. 10. Panel de estado.

Pruebas: - Selección. - Navegación temporal. - Zoom. - Posiciones
límite. - Render con muchos cues. - Regresión visual.

**Gate:** GRID navegable y estable con datos de prueba.

### Fase 3 --- Transporte simulado y timecode

**Estado: PASS (completada en Fase 6 del plan v2.0 — AKAI_GUI_EXECUTION_PLAN.md, 28-12-2026)**

Tareas: 1. Máquina de estados de transporte. 2. Play/Stop/Record
simulado. 3. Rewind/Fast Forward. 4. Jog/Shuttle. 5. Play
To/From/Over/Last. 6. Cycle IN--OUT. 7. Representación exacta de
timecode. 8. Entrada numérica. 9. Estados y mensajes.

Pruebas: - Transiciones válidas e inválidas. - Timecode en distintos
formatos confirmados. - límites y rollover. - Cycle. - Cancelación. -
Ausencia de acciones físicas.

**Gate:** transporte simulado determinista, probado y sin conexión
hardware.

### Fase 4 --- Autolocator

**Estado: PASS (completada en Fase 7 del plan v2.0 — AKAI_GUI_EXECUTION_PLAN.md, 28-12-2026)**

Tareas: 1. Modelo de memorias. 2. Store/Goto. 3. IN/OUT/MARK. 4.
Start/End. 5. Memorias numeradas. 6. Store Next. 7. Entrada de timecode.
8. Auto Locate/Rehearse/Cycle/Pre-roll según matriz.

Pruebas: - 00--99. - Memorias vacías y ocupadas. - Persistencia. -
posiciones negativas/inválidas. - navegación.

**Gate:** localizador simulado completo según alcance confirmado.

### Fase 5 --- Motor de edición no destructiva

**Estado: PASS (completada en Fase 8 del plan v2.0 — AKAI_GUI_EXECUTION_PLAN.md, 28-12-2026)**

Tareas: 1. Modelo de operaciones. 2. Undo/Redo. 3. Clipboard. 4.
Copy/Cut/Erase/Discard. 5. Paste/Overlay/Insert con semánticas
separadas. 6. Split. 7. Trim. 8. Slip. 9. Nudge. 10. Execute/Exit. 11.
Historial y confirmaciones.

Pruebas: - Tests de dominio exhaustivos. - Operaciones en límites de
cue. - Selección múltiple. - Undo/Redo encadenado. - Pérdida de datos. -
Operaciones canceladas. - Idempotencia cuando aplique.

**Gate:** edición simulada consistente, reversible donde corresponda y
sin corrupción del modelo.

### Fase 6 --- Libraries y grupos

**Estado: PASS (completada en Fase 9 del plan v2.0 — AKAI_GUI_EXECUTION_PLAN.md, 28-12-2026)**

Tareas: 1. Modelo de Library. 2. Clips y metadatos. 3.
Importación/recuperación simulada. 4. Clipboards. 5. Group Store/Recall.
6. User Keys. 7. Macros y permisos.

Pruebas: - Persistencia. - slots vacíos/ocupados. - macros inválidas. -
acciones destructivas. - restauración de grupos.

**Gate:** librerías y personalización probadas sobre datos locales.

### Fase 7 --- Mezclador, medidores y grabación simulada

**Estado: PASS (completada en Fase 10 del plan v2.0 — AKAI_GUI_EXECUTION_PLAN.md, 28-12-2026)**

Tareas: 1. Canales. 2. Faders. 3. Pan. 4. Asignaciones A/B. 5. Medidores
simulados. 6. Armado de pistas. 7. Selección de entradas simuladas. 8.
Record/Punch/Rehearse. 9. Estados de protección.

Pruebas: - Rangos de fader/pan. - actualización de medidores. - estados
de armado. - conflictos de pistas. - protección de grabación. -
rendimiento.

**Gate:** mezclador y grabación visuales y funcionales en simulador.

### Fase 8 --- Proyectos, discos e intercambio

**Estado: PASS (completada en Fase 11 del plan v2.0 — AKAI_GUI_EXECUTION_PLAN.md, 28-12-2026)**

Tareas: 1. Crear/abrir/guardar proyecto local. 2. Validación de formato.
3. Directorio y listado. 4. Modelo de discos. 5. SCSI IDs como datos de
configuración, sin acceder a hardware. 6. Import/export simulados. 7.
Formatos Akai/Pro Tools/Fairlight según matriz. 8. Handles. 9. Logs de
operación.

Pruebas: - Persistencia. - proyectos corruptos. - formatos no
compatibles. - espacio insuficiente simulado. - export cancelado. -
integridad de datos.

**Gate:** flujos de proyecto probados y limitaciones claramente
señaladas.

### Fase 9 --- Sistema, sincronía visual y máquinas externas

**Estado: PASS (completada en Fase 12 del plan v2.0 — AKAI_GUI_EXECUTION_PLAN.md, 29-12-2026)**

Tareas: 1. Árbol de System Settings. 2. Track Mapping. 3. Save/Load
Settings. 4. Clock/Timecode/Word Clock status. 5. External Machine. 6.
DSP. 7. MIDI. 8. Biphase y GPI/GPO solo si se documentan. 9. Gestión de
opciones. 10. Ayuda contextual.

Pruebas: - Configuración válida/inválida. - persistencia. - funciones
opcionales deshabilitadas. - estados desconectados. - errores de
comunicación simulados.

**Tareas completadas (Fase 12 del plan v2.0):** 1-10 implementadas en
simulación (SystemPanel, SystemSettingsForm, TrackMappingPanel,
SyncStatusPanel, ExternalMachinePanel, DiagnosticsPanel); sin sincronización
real.

**Gate:** todas las pantallas previstas están representadas; no se
ejecuta sincronización real.

### Fase 10 --- Integración, accesibilidad y optimización

Tareas: 1. Recorrer flujos completos. 2. Test E2E. 3. Pruebas
teclado/táctil. 4. Accesibilidad. 5. Rendimiento. 6. Revisión de
arquitectura. 7. Refactor global justificado. 8. Auditoría de
dependencias. 9. Manual de usuario. 10. Release candidato.

Pruebas: - Flujos de usuario completos. - regresión. - rendimiento con
proyectos de prueba. - persistencia tras reinicio. - errores
recuperables. - responsive.

**Gate:** interfaz funcional validada en simulador y lista para abordar
un proyecto separado de sincronización.

### Fase 11 --- Empaquetado de escritorio y Android

Tareas: 1. Evaluar Tauri. 2. Crear paquete Linux. 3. Crear paquete
Windows. 4. Evaluar PWA/Capacitor Android. 5. Adaptar controles
táctiles. 6. Probar persistencia y actualizaciones. 7. Documentar
instalación y recuperación.

**Gate:** paquetes reproducibles y pruebas en dispositivos/plataformas
disponibles.

### Fase 12 --- Proyecto posterior: sincronización física

No forma parte de este desarrollo gráfico. Requerirá: - Investigación de
protocolo. - Confirmación documental. - Captura y análisis controlado de
tráfico si procede. - Especificación de comandos. - Adaptador
hardware. - Lectura de estado antes de escritura. - Interlocks de
seguridad. - Pruebas con el equipo real. - Plan de rollback. -
Validación de que no se modifica firmware.

------------------------------------------------------------------------

## 8. Estrategia de pruebas

### 8.1 Pirámide

- Unitarias: lógica de timecode, edición, localización y estados.
- Integración: stores, servicios y adaptadores.
- Componentes: interacción de controles y estados.
- E2E: flujos completos.
- Visuales: capturas comparables y regresión de layout.
- Manuales: ergonomía, claridad y equivalencia con el DL1500.

### 8.2 Fixtures y datos de prueba

Crear fixtures reproducibles: - Proyecto vacío. - Proyecto de ocho
pistas. - Proyecto con pistas virtuales adicionales. - Proyecto con cues
solapados. - Proyecto con cues en límites. - Proyecto con memorias de
localización. - Proyecto con biblioteca. - Proyecto con distintas
asignaciones de salida. - Disco lleno simulado. - Proyecto protegido. -
Estados de timecode/clock válidos e inválidos.

### 8.3 Cobertura

Objetivo inicial: - Dominio crítico: 90% o más de cobertura de
líneas/ramas donde sea razonable. - UI: priorizar cobertura de
interacciones y estados, no perseguir un porcentaje artificial. - No
reducir cobertura para hacer pasar el pipeline.

### 8.4 Casos de regresión obligatorios

- Paste no debe comportarse como Insert.
- Overlay no debe borrar huecos no cubiertos.
- Undo debe restaurar el estado anterior.
- Redo debe restaurar la operación.
- Trim no debe crear duraciones negativas.
- Locator no debe aceptar posiciones fuera del rango permitido.
- Track Mapping no debe asignar dos fuentes incompatibles sin regla
    explícita.
- Una función opcional no debe aparecer como operativa si no está
    confirmada.
- El simulador nunca debe enviar comandos físicos.
- Los estados de hardware no deben fingirse.

------------------------------------------------------------------------

## 9. Política de refactorización y calidad del código

El agente debe preferir:

- Funciones pequeñas con una responsabilidad.
- Tipos explícitos en límites de módulo.
- Componentes visuales reutilizables.
- Lógica de dominio independiente de React.
- Servicios con contratos claros.
- Errores tipados y mensajes útiles.
- Nombres de variables que expresen intención.
- Constantes en lugar de valores mágicos.
- Evitar `any` en TypeScript.
- Evitar `except Exception` indiscriminado en Python.
- Evitar duplicación.
- Evitar abstracciones prematuras.
- Evitar dependencias que resuelvan un problema trivial.
- Evitar archivos gigantes y componentes monolíticos.
- No introducir optimizaciones prematuras sin medición.

Antes de cerrar una fase, el agente debe realizar una revisión
explícita: - ¿Hay código duplicado? - ¿Hay componentes demasiado
grandes? - ¿Hay funciones con demasiadas responsabilidades? - ¿Hay
estados derivados almacenados innecesariamente? - ¿Hay dependencias
circulares? - ¿Hay tipos débiles? - ¿Hay código muerto? - ¿Hay
comentarios que describen lo que el código ya expresa? - ¿Hay errores
silenciosos? - ¿Hay pruebas que verifican implementación en lugar de
comportamiento?

------------------------------------------------------------------------

## 10. Desarrollo autónomo: protocolo de trabajo del agente

### 10.1 Unidad de trabajo

El agente recibirá una sola fase o subfase. No se le pedirá "construye
toda la aplicación" de una vez.

Cada tarea debe contener: - Identificador. - Objetivo. - Contexto y
referencias. - Archivos permitidos/previsibles. - Criterios de
aceptación. - Pruebas requeridas. - Restricciones. - Condiciones de
parada.

### 10.2 Autonomía permitida

El agente puede: - Inspeccionar repositorio. - Leer documentación del
proyecto. - Proponer un plan de cambios. - Crear y modificar código. -
Ejecutar tests, lint, type checks y build. - Diagnosticar y corregir
errores. - Refactorizar código relacionado. - Actualizar documentación y
matriz. - Preparar commits o pull requests si el flujo lo autoriza.

El agente no puede: - Inventar detalles del protocolo Akai. - Conectar
con el hardware durante estas fases. - Borrar archivos o datos del
usuario sin autorización. - Ejecutar formateos o comandos destructivos
sobre medios físicos. - Añadir dependencias de gran tamaño sin
justificarlo. - Saltarse tests o desactivar reglas para ocultar
fallos. - Marcar un gate como PASS si hay checks fallidos. - Continuar
cuando falte un dato de hardware/documentación imprescindible.

### 10.3 Informe obligatorio al final de cada subfase

``` text
PHASE:
TASK:
STATUS: PASS | BLOCKED | FAIL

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
- ...

TYPE CHECK:
- ...

DEBUG:
- Root cause:
- Fix:
- Regression test:

REFACTOR REVIEW:
- Duplication:
- Complexity:
- Dead code:
- Dependencies:

DOCUMENTATION:
- ...

KNOWN LIMITATIONS:
- ...

NEXT TASK:
- ...
```

### 10.4 Regla de avance

- `PASS`: se puede iniciar la siguiente subfase.
- `BLOCKED`: esperar datos o decisión del usuario.
- `FAIL`: corregir; no avanzar.

La automatización puede encadenar tareas únicamente cuando el gate
anterior haya devuelto `PASS`. La supervisión humana seguirá siendo
obligatoria para decisiones de producto, cambios de alcance, operaciones
destructivas y cualquier interacción futura con hardware.

------------------------------------------------------------------------

## 11. Entregables del proyecto

1. Repositorio versionado.
2. Matriz funcional trazable.
3. Mapa de pantallas.
4. Design system.
5. Prototipo navegable.
6. Simulador.
7. Motor de dominio.
8. Editor GRID.
9. Transporte y Autolocator.
10. Edición y bibliotecas.
11. Mezclador y grabación simulada.
12. Gestión de proyectos y discos.
13. Configuración y pantallas de estado.
14. Suite de pruebas.
15. Pipeline CI.
16. Documentación técnica.
17. Manual de usuario.
18. Informe de limitaciones.
19. Paquetes de escritorio y Android, en fases posteriores.

------------------------------------------------------------------------

## 12. Criterios finales de aceptación

La fase de interfaz gráfica se considerará completada cuando:

- La matriz funcional esté revisada y trazable.
- Todas las funciones aplicables del DL1500 estén representadas.
- Todas las funciones propias del DD8 Plus relevantes para la UI estén
    representadas.
- Las funciones opcionales estén identificadas y no se presenten como
    disponibles sin confirmación.
- GRID, transporte, Autolocator, edición, Libraries, mezcla,
    grabación, proyectos, discos, import/export, sistema y macros estén
    implementados en simulador según el alcance confirmado.
- Los flujos principales funcionen de principio a fin.
- Las pruebas automáticas, lint, formato, análisis de tipos y build
    estén verdes.
- La revisión de código confirme modularidad, simplificación y
    ausencia de deuda evidente introducida.
- La aplicación funcione sin hardware conectado.
- No se haya implementado ni activado sincronización física.
- La documentación y limitaciones estén actualizadas.

**Principio final:** primero fidelidad funcional y fiabilidad; después
sincronización. Una interfaz atractiva que no represente correctamente
el comportamiento del Akai no cumple el objetivo.

------------------------------------------------------------------------

## 13. Referencias iniciales de verificación

- DD8 Plus Operator's Manual v2.20 --- Locator: memorias 00--99,
    IN/OUT/MARK y localización por timecode.
- DD8 Plus Operator's Manual v2.20 --- Track Mapping: asignación de
    pistas virtuales a las ocho pistas de reproducción.
- DD8 Plus Operator's Manual v2.20 --- Export Project: formatos Akai,
    Akai→Fairlight, Pro Tools 4 y Pro Tools 24, con requisitos de disco.
- DL1500/DD1500 Operation Manual v2.00 --- Panel Layout: track keys,
    groups, HELP/NAME, LCD/soft keys, meters, utilities, autolocator,
    transporte, jog/shuttle, fader y pan.
- DL1500/DD1500 Operation Manual v2.00 --- Editing: operaciones de
    edición, clipboard, Libraries, controles y navegación.

Las referencias deben completarse con páginas exactas en la matriz
funcional antes de declarar cerrada la Fase 0.
