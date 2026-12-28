# Reglas para Kilo — Proyecto Akai GUI

Este documento define las reglas de trabajo para el agente Kilo en el proyecto Akai DD8 Plus + DL1500 GUI.

## Contexto del proyecto

- **Alcance:** 1 × Akai DD8 Plus + 1 × Akai DL1500 (simulador, sin hardware físico)
- **Stack:** React 18 + TypeScript estricto + Vite + Zustand + Vitest + Playwright
- **Arquitectura:** UI → Application Use Case → Domain Model → Port → Simulator Adapter
- **Modo:** SIMULATOR únicamente. No hay comunicación con hardware físico (AKAINET, serial, MIDI, SCSI)

## Reglas no negociables

1. **No conectar hardware** durante este plan. El simulador no enviará comandos por ninguna interfaz física.
2. **No inventar compatibilidad.** Una función de otro modelo Akai no se atribuirá al DD8 Plus sin evidencia documental.
3. **No convertir maqueta en función.** Todo control debe indicar si está implementado, simulado, deshabilitado o pendiente.
4. **No marcar función como confirmada sin referencia.** La matriz debe indicar manual, versión y página verificable.
5. **No continuar con una puerta de calidad fallida.** Cada fase debe pasar su Gate antes de avanzar.
6. **No ocultar fallos** desactivando tests, reglas de lint o comprobaciones de tipos.
7. **No introducir dependencias** sin justificar coste, mantenimiento y compatibilidad.
8. **No hacer reescrituras globales** sin plan, pruebas y revisión de diff.
9. **Toda operación destructiva simulada** debe tener confirmación y comportamiento de undo.
10. **La aplicación debe ser útil sin GPU dedicada** y con recursos modestos.

## Ciclo de trabajo obligatorio (por cada tarea)

1. Leer plan, ADR, matriz funcional y código relacionado.
2. Explicar objetivo, alcance y archivos que se prevé modificar.
3. Definir criterios de aceptación observables.
4. Implementar el cambio mínimo.
5. Añadir/actualizar pruebas junto al código.
6. Ejecutar `npm run typecheck` — debe pasar.
7. Ejecutar `npm run lint` — debe pasar.
8. Ejecutar `npm run format:check` — debe pasar.
9. Ejecutar `npm run test` — debe pasar.
10. Ejecutar `npm run build` — debe pasar.
11. Reproducir y resolver errores; no silenciar excepciones.
12. Hacer refactor controlado y repetir toda la suite.
13. Revisar diff, archivos generados, dependencias y código muerto.
14. Actualizar documentación, matriz y release notes.
15. Emitir informe de fase.
16. Esperar `PASS` antes de empezar la siguiente.

## Comandos disponibles

| Comando | Propósito |
| --------- | ----------- |
| `npm run dev` | Servidor de desarrollo (Vite) |
| `npm run build` | Build de producción (tsc + vite build) |
| `npm run test` | Ejecutar pruebas unitarias (Vitest) |
| `npm run lint` | Ejecutar ESLint |
| `npm run format` | Formatear con Prettier |
| `npm run format:check` | Verificar formato con Prettier |
| `npm run typecheck` | Verificar tipos con TypeScript |
| `npm run ci` | Ejecutar todo el pipeline de CI |

## Estructura del proyecto

```
src/
  components/   — Componentes React (Header, Grid, Transport, Dl1500Panel, ModeSelector)
  hooks/        — Hooks personalizados de React
  store/        — Estado global (Zustand: useAppStore)
  types/        — Definiciones de TypeScript (domain types)
  utils/        — Utilidades puras
  services/     — Capa de servicios (puertos, adaptadores)
  assets/       — Recursos estáticos
  pages/        — Páginas completas
tests/
  unit/         — Pruebas unitarias
  component/    — Pruebas de componentes
  e2e/          — Pruebas end-to-end (Playwright)
  setup.ts      — Configuración de pruebas (jsdom, jest-dom)
docs/
  decisions/    — ADR (Architecture Decision Records)
  known-limitations.md
  release-notes.md
  functional-matrix.md
  functional-matrix.csv
  data-model.md
  screen-map.md
legacy/
  prototype-tkinter/  — Prototipo Tkinter original (referencia, no modificar)
```

## Estados de calidad permitidos

- `PASS`: todos los criterios y checks aplicables se han superado.
- `BLOCKED`: falta una decisión, fuente o dato; detenerse y preguntar.
- `FAIL`: hay fallos; corregir y repetir.
- `NOT_RUN`: prueba no ejecutada; nunca equivale a PASS.
- `NOT_APPLICABLE`: prueba no pertinente, con justificación explícita.

## Informe obligatorio de Kilo (por cada tarea)

```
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
- Command: npm run test
  Result: PASS/FAIL
- Command: npm run lint
  Result: PASS/FAIL
- Command: npm run typecheck
  Result: PASS/FAIL
- Command: npm run build
  Result: PASS/FAIL

LINT / FORMAT: PASS/FAIL
TYPE CHECK / STATIC ANALYSIS: PASS/FAIL
BUILD: PASS/FAIL
E2E / MANUAL: PASS/FAIL/NOT_APPLICABLE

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
```

## Skills a activar por fase

- **QA Engineer** y **Technical Writer**: participan siempre.
- **Debugging Engineer** y **Refactoring Engineer**: se activan en cada gate.
- **Software Architect**: Fases 1–3 y revisiones mayores.
- **UX/UI Designer**: Fases 1–12.
- **Domain Modeler**: Fases 2–8.
- **Accessibility Reviewer**: Fases 1, 10 y 11.
- **Security Reviewer**: Fases 1, 8, 10 y 11.
- **Performance Engineer**: Fases 3, 4, 7 y 10.
- **Akai Documentation Researcher**: Fases 0, 2 y cualquier función nueva.
- **Product Analyst**: Fases 0–3 y cambios de alcance.
- **Test Automation Engineer**: Desde Fase 1.
- **Release Engineer / DevOps**: Fases 1, 10 y 11.
- **Migration Engineer**: Fase 1 (migración desde Tkinter).
