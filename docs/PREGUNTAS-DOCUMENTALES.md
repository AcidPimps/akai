# Preguntas Documentales Abiertas — Fase 2

Este documento registra las preguntas que requieren verificación contra los manuales oficiales de Akai antes de poder marcar funciones como `VERIFIED` en la matriz funcional.

## Preguntas sobre el Akai DD8 Plus (Manual v2.20, septiembre 1998)

| ID | Pregunta | Sección del manual esperada | Prioridad |
|----|----------|----------------------------|-----------|
| DQ-01 | ¿Cuál es el número exacto de pistas físicas y virtuales del DD8 Plus? | Especificaciones técnicas | Alta |
| DQ-02 | ¿Cuál es el formato de timecode soportado (SMPTE, MTC, interno)? | Timecode/sincronización | Alta |
| DQ-03 | ¿Cuántas memorias de autolocator soporta el DD8 Plus (00-99 o diferente)? | Autolocator | Alta |
| DQ-04 | ¿Qué operaciones de edición soporta: COPY, CUT, ERASE, PASTE, OVERLAY, INSERT, SPLIT, TRIM? | Edición de cues | Alta |
| DQ-05 | ¿Cuál es la semántica exacta de PASTE vs OVERLAY vs INSERT? | Edición de cues | Alta |
| DQ-06 | ¿Soporta el DD8 Plus pistas virtuales y TrackMapping? | Pistas virtuales | Media |
| DQ-07 | ¿Qué formatos de disco soporta el DD8 Plus? | Gestión de discos | Media |
| F-008 | ¿Qué comandos de transporte soporta más allá de PLAY/STOP/REC/REW/FF? | Transporte | Media |
| DQ-09 | ¿Soporta punch-in, auto-punch, rehearse, pre-roll? | Grabación | Media |
| DQ-10 | ¿Cuántos slots de clipboard tiene el DD8 Plus? | Clipboards | Baja |

## Preguntas sobre el Akai DL1500 (Manual v2.00, marzo 1996)

| ID | Pregunta | Sección del manual esperada | Prioridad |
|----|----------|----------------------------|-----------|
| DQ-11 | ¿Cuántos segmentos tienen los medidores del DL1500 (20 o diferente)? | Medidores | Media |
| DQ-12 | ¿Qué fuentes de medidor soporta (PROGRAM, INPUT, MIX A, MIX B)? | Medidores | Media |
| DQ-13 | ¿Qué teclas de utilidad tiene el DL1500 (DISK DIRECTORY, SYSTEM, etc.)? | Panel principal | Media |
| DQ-14 | ¿Cuántas teclas GROUP tiene el DL1500? | Panel superior | Baja |
| DQ-15 | ¿Qué soft-keys F1-F6 tiene el DL1500 y qué funciones asignan? | Panel superior | Baja |

## Preguntas transversales

| ID | Pregunta | Prioridad |
|----|----------|-----------|
| DQ-16 | ¿El DD8 Plus y el DL1500 usan los mismos nombres para las funciones de transporte? | Alta |
| DQ-17 | ¿Hay diferencias en el comportamiento de autolocator entre DD8 Plus y DL1500? | Alta |
| DQ-18 | ¿Qué funciones del DL1500 no están disponibles en el DD8 Plus y viceversa? | Alta |
| DQ-19 | ¿Existe documentación sobre el formato de archivo de proyecto del DD8 Plus? | Media |
| DQ-20 | ¿Qué opciones de exportación (OMF, EDL, Akai) soporta realmente el DD8 Plus? | Media |

## Criterios para marcar como VERIFIED

Una función solo puede marcarse como `VERIFIED` en la matriz funcional cuando se cumplan TODOS los siguientes:

1. Se ha leído la sección completa del manual (no solo el título o capturas)
2. Se ha registrado: manual, versión, número de página y cita/resumen breve
3. Se ha distinguido si la función aplica a DD8 Plus, DL1500, ambas, o es opcional
4. No se han mezclado capacidades de modelos diferentes (ej. DR16 no se atribuye a DD8 Plus)

## Estado actual

Todas las funciones de la matriz están marcadas como `UNVERIFIED` porque no se ha podido verificar contra los manuales físicos. Se requiere acceso a los documentos de referencia listados en `AKAI_GUI_DEVELOPMENT_PLAN.md` sección 1.1:

- Akai DD8 Plus Operator's Manual, versión 2.20, septiembre de 1998
- Akai DD1500 / DL1500 Operation Manual, versión 2.00, marzo de 1996