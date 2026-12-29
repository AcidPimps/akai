# Akai DD8 Plus + DL1500 — GUI Simuladora

Interfaz gráfica simuladora (modo SIMULATOR únicamente) para el conjunto
**Akai DD8 Plus + Akai DL1500**. No se comunica con hardware físico.

## Requisitos

- Node.js 20+
- npm 10+

## Instalación

```bash
git clone https://github.com/AcidPimps/akai.git
cd akai
npm ci
```

## Desarrollo

```bash
npm run dev
```

Abre http://localhost:5173

## Calidad

```bash
npm run format:check
npm run lint
npm run typecheck
npm run test
npm run build
```

O todo junto:

```bash
npm run ci
```

## Pruebas E2E

```bash
npx playwright install
npm run test:e2e
```

## Estructura

Ver `AGENTS.md` y `docs/`.

## Licencia

Uso personal.
