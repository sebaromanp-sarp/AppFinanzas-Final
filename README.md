# 💰 Mis Finanzas

Aplicación personal para ordenar las finanzas del hogar. Registra sueldos, cuentas de agua, luz, gas, internet y cualquier gasto extra. Inspirada en Fintonic, PocketGuard y Wallet.

**Stack:** Next.js 16 · Tailwind CSS v4 · Vercel Postgres · Recharts

---

## 🚀 Despliegue en Vercel — paso a paso

### 1. Sube el código a GitHub

```bash
git init
git add .
git commit -m "chore: finanzas app inicial"
gh repo create mis-finanzas --private --push --source=.
```

### 2. Importa el repositorio en Vercel

1. Ingresa a [vercel.com](https://vercel.com) → **Add New Project**.
2. Selecciona el repositorio `mis-finanzas`.
3. Deja el **Framework Preset** en `Next.js` y haz clic en **Deploy**.

### 3. Crea la base de datos Vercel Postgres

1. En tu proyecto de Vercel → pestaña **Storage** → **Create Database** → **Postgres**.
2. Vercel agregará automáticamente las variables `POSTGRES_URL`, etc. a tu proyecto.

### 4. Agrega tus variables de entorno

En **Settings → Environment Variables**:

| Variable | Descripción |
|---|---|
| `POSTGRES_URL` | Se agrega sola al conectar la BD ✅ |
| `APP_PASSWORD` | Contraseña de acceso a la app (recomendado) |

### 5. Redespliega

**Deployments** → último deploy → **Redeploy**. Las tablas y categorías iniciales se crean solas la primera vez.

---

## 🖥️ Desarrollo local

```bash
cp .env.example .env.local
# Edita .env.local con tu POSTGRES_URL

npm install
npm run dev
```

---

## 🗂️ Páginas

| Ruta | Descripción |
|---|---|
| `/dashboard` | Resumen del mes: saldo, medidor de uso, gráficos |
| `/movimientos` | Tabla completa con filtros |
| `/servicios` | Tarjetas CRM para agua, luz, gas, internet |
| `/categorias` | Crear y eliminar categorías |

---

## 💡 Personalización rápida

- **Moneda:** `src/lib/format.ts` → cambia `"CLP"` por `"EUR"`, `"MXN"`, `"COP"`, etc.
- **Categorías iniciales:** función `seedCategories()` en `src/lib/db.ts`
- **Colores:** tokens en `src/app/globals.css` bajo `@theme`
