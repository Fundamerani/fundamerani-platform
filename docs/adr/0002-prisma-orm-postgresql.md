# ADR 0002: Uso de Prisma ORM con PostgreSQL

- **Estado:** Aceptado
- **Fecha:** 2026-12-28

## Contexto

El backend en NestJS necesita una base de datos relacional robusta para gestionar usuarios, documentos de identidad, códigos de acceso y contenido educativo, con un flujo seguro de migraciones versionadas en repositorio y buen tipado en TypeScript.

## Decisión

Utilizar **PostgreSQL** como motor de base de datos relacional y **Prisma ORM** en `apps/api` para el modelado del esquema (`schema.prisma`), generación automática de tipos en TypeScript y control de migraciones (`prisma migrate`).

## Consecuencias

- **Positivas:** Autocompletado y seguridad de tipos estricta en servicios de NestJS, historial claro de cambios de esquema en Git y despliegue predecible en entornos de Kubernetes.
- **Negativas / Riesgos:** Las consultas analíticas muy complejas pueden requerir el uso puntual de SQL nativo (`$queryRaw`).
