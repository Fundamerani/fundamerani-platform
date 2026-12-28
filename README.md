# Fundamerani Platform

Monorepo de la plataforma Fundamerani construido con **NestJS** (backend con Prisma + PostgreSQL) y **Angular** (paneles web).

---

## Requisitos previos

- **Node.js** >= 22.x
- **pnpm** >= 9.x (`corepack enable` o `npm install -g pnpm`)
- **PostgreSQL** >= 15 (local o mediante Docker)

---

## Levantar el proyecto en 3 comandos

```bash
# 1. Instalar todas las dependencias del monorepo
pnpm install

# 2. Configurar variables de entorno y aplicar migraciones de Prisma
cp apps/api/.env.example apps/api/.env && pnpm --filter api exec prisma migrate dev

# 3. Levantar las 3 aplicaciones en modo desarrollo
pnpm --parallel -r dev
```

_(Nota: Si aún no tienes un script `dev` unificado en las apps de Angular, asegúrate de que `admin` e `interactive` tengan `"dev": "ng serve --port 4200"` y `"dev": "ng serve --port 4201"` en sus respectivos `package.json`, y `api` tenga `"dev": "nest start --watch"`)._

---

## Puertos y aplicaciones

| Aplicación      | Ruta               | Tecnología      | Puerto local | URL                     |
| :-------------- | :----------------- | :-------------- | :----------- | :---------------------- |
| **API**         | `apps/api`         | NestJS + Prisma | `3000`       | `http://localhost:3000` |
| **Admin**       | `apps/admin`       | Angular         | `4200`       | `http://localhost:4200` |
| **Interactive** | `apps/interactive` | Angular         | `4201`       | `http://localhost:4201` |

---

## Base de datos y migraciones

El backend (`apps/api`) utiliza **Prisma ORM** conectado a **PostgreSQL**.

- **Ejecutar migraciones en desarrollo:**
  ```bash
  pnpm --filter api exec prisma migrate dev
  ```
- **Regenerar el cliente de Prisma (tras cambios en `schema.prisma`):**
  ```bash
  pnpm --filter api exec prisma generate
  ```
- **Abrir interfaz visual de base de datos (Prisma Studio):**
  ```bash
  pnpm --filter api exec prisma studio
  ```

---

## Variables de entorno (`apps/api/.env`)

Asegúrate de contar con un archivo `.env.example` en `apps/api/` (sin credenciales reales) con las variables necesarias para arrancar el servidor:

```env
PORT=3000
DATABASE_URL="postgresql://usuario:password@localhost:5432/fundamerani?schema=public"
JWT_SECRET="cambia-este-secreto-en-local"
```
