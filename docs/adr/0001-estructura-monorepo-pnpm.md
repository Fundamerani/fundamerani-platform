# ADR 0001: Estructura de Monorepo con pnpm workspaces

- **Estado:** Aceptado
- **Fecha:** 2026-12-28

## Contexto

La plataforma requiere desarrollar y mantener tres aplicaciones estrechamente relacionadas: un backend API (`api` en NestJS), un panel administrativo (`admin` en Angular) y una aplicación orientada a estudiantes (`interactive` en Angular), compartiendo estándares de calidad de código, linters y flujos de CI/CD.

## Decisión

Adoptar un monorepo gestionado con **pnpm workspaces** bajo el directorio `apps/` (`apps/api`, `apps/admin`, `apps/interactive`), centralizando en la raíz las herramientas de formato (Prettier), hooks de Git (Husky + Commitlint + lint-staged) y pipelines de integración continua.

## Consecuencias

- **Positivas:** Instalación rápida con ahorro de disco gracias a pnpm, visibilidad unificada en Pull Requests y configuración única de calidad de código.
- **Negativas / Riesgos:** Requiere configurar pipelines y Dockerfiles filtrando por paquete (`pnpm --filter`) para evitar reconstrucciones innecesarias en Kubernetes.
