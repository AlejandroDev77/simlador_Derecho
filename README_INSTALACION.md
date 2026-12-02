# Jurissim — Guía Rápida de Instalación en Otro Equipo

Guía corta paso a paso para clonar, configurar y ejecutar **Jurissim** en una computadora nueva (Windows / macOS / Linux).

---

## 1. Requisitos Previos

Instalar antes de comenzar:
- **Git**
- **Python** `>= 3.10` (recomendado `3.11`)
- **Node.js** `>= 20.x` (requerido por Vite 8) y `npm`
- **PostgreSQL** (pgAdmin) — *opcional: si no se configura, el sistema usa SQLite local automáticamente*
- **Clave API de OpenAI** (`OPENAI_API_KEY`) con acceso a `gpt-4o-mini` y `tts-1`

---

## 2. Descargar el Proyecto

```bash
git clone <URL_DEL_REPOSITORIO>
cd simlador_Derecho
```

---

## 3. Configurar Base de Datos (PostgreSQL)

1. Abre **pgAdmin** (o `psql`) y crea una base de datos vacía llamada **`derecho`**.
2. *(Opcional)* Si solo quieres probar rápido sin instalar PostgreSQL, omite este paso y el sistema creará `simulador.db` (SQLite) automáticamente.

---

## 4. Configurar e Iniciar el Backend (`FastAPI`)

Abre una terminal en la carpeta `backend/`:

```bash
cd backend
python -m venv .venv
```

Activa el entorno virtual:
- **Windows (PowerShell):**
  ```powershell
  .venv\Scripts\Activate.ps1
  ```
- **Windows (CMD):**
  ```bat
  .venv\Scripts\activate.bat
  ```
- **macOS / Linux:**
  ```bash
  source .venv/bin/activate
  ```

Instala las dependencias:
```bash
pip install -r requirements.txt
```

Crea el archivo `backend/.env` con tus credenciales:
```env
OPENAI_API_KEY=sk-tu-clave-de-openai
OPENAI_MODEL=gpt-4o-mini
LLM_PROVIDER=openai

DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=derecho
DB_USERNAME=postgres
DB_PASSWORD=tu-contraseña-de-postgres

ENVIRONMENT=development
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Ejecuta las migraciones de la base de datos:
```bash
alembic upgrade head
```
*(Alternativa si prefieres el script directo: `python migrate.py`)*

Inicia el servidor backend en el puerto `8001`:
```bash
uvicorn main:app --host 127.0.0.1 --port 8001 --reload
```

Verifica en el navegador que responde: `http://127.0.0.1:8001/health`

---

## 5. Configurar e Iniciar el Frontend (`React + Vite`)

Abre una **segunda terminal** en la carpeta `frontend/`:

```bash
cd frontend
npm install
```

Inicia el servidor de desarrollo:
```bash
npm run dev
```

Abre la aplicación en tu navegador:
**`http://localhost:5173`**

*(Nota: Vite ya incluye el proxy `/api` → `http://127.0.0.1:8001`, por lo que no requiere configuración adicional).*

---

## 6. (Opcional) Exponer con Túnel Cloudflare para Usar en Celulares

Para probar la cámara del escáner documental o abrir el simulador desde un celular por **HTTPS**, instala `cloudflared` y abre una **tercera terminal** (con backend y frontend corriendo):

```powershell
cloudflared tunnel --url http://127.0.0.1:5173
```
*(En Windows, si no está en el PATH: `& "C:\Program Files (x86)\cloudflared\cloudflared.exe" tunnel --url http://127.0.0.1:5173`)*

Copia el enlace `https://....trycloudflare.com` que aparece en consola y ábrelo en el celular.

---

## 7. Solución Rápida de Errores Comunes

- **Error de Node al correr `npm run dev` (`styleText` / rolldown):** Actualiza Node.js a la versión **20 o superior**.
- **Error de conexión a PostgreSQL:** Verifica que el servicio de PostgreSQL esté activo en el puerto `5432`, que la base de datos `derecho` exista y que `DB_PASSWORD` en `backend/.env` coincida con tu usuario `postgres`.
- **La cámara no abre desde otro dispositivo:** Asegúrate de acceder por `https://...` (túnel Cloudflare) o `http://localhost:5173`.
