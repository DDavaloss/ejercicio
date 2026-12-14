# Ejercicios (`ejercicio.ddavalos.me`)

Aplicación web personal de entrenamiento, progresiones de calistenia, seguimiento de Planet Fitness / Action Black y recomposición corporal, optimizada para correr en **Raspberry Pi (`192.168.0.196`)** en el puerto **`3020`** detrás de **Cloudflare**.

---

## Características Principales
- **Unidades duales siempre visibles:** captura por defecto en `lb` y `mi` con conversión instantánea a `kg` y `km` en toda la app.
- **Tema Día / Noche automático:** cambia automáticamente según la hora local del dispositivo donde abres el navegador (Día `7:00–18:59`, Noche `19:00–6:59`), con selector manual (`Auto | Día | Noche`).
- **Planes precargados:**
  - **Plan Principal (6 días):** Empuje / Tirón / Pierna+Core × 2 combinando calistenia al inicio + máquinas de Planet Fitness.
  - **Plan 2 (Full Body Calistenia):** para días en casa o alternar con clases de **Action Black**.
- **Academia de Calistenia desde Cero:** 4 rutas (Empuje, Tirón, Core, Pierna) con animaciones SVG integradas, técnica y desbloqueo automático de niveles.
- **Garmin Venu 2:** nombres exactos de Garmin Connect en cada ejercicio, modal **Vista Garmin** por rutina y script opcional `scripts/garmin_sync.py`.
- **Báscula Etekcity Fit 8S (VeSync):** importador CSV directo de VeSync + endpoint webhook (`/api/body/webhook`) listo para automatización desde **Apple Health + Atajos de iPhone**.

---

## 1. Subir o Actualizar Cambios a GitHub (Windows — *Git Bash Here*)

Haz clic derecho dentro de la carpeta `Ejercicios` → **Open Git Bash here** (o *Mostrar más opciones → Git Bash Here*).

### Primera vez (si aún no está conectado a GitHub)
```bash
git init
git branch -M main
git add .
git commit -m "Versión inicial de Ejercicios"
git remote add origin https://github.com/TU_USUARIO/ejercicio-ddavalos.git
git push -u origin main
```

### Cada vez que hagamos cambios nuevos
```bash
git status
git add .
git commit -m "Descripción breve del cambio"
git push
```

> **Nota:** Tu base de datos (`data/*.db`), tu `.env`, `node_modules/` y `client/dist/` están excluidos en `.gitignore` para no subir contraseñas ni datos personales a GitHub.

---

## 2. Actualizar la App en tu Raspberry Pi (`192.168.0.196`)

Conéctate por SSH a tu Raspberry Pi, entra a la carpeta del proyecto y descarga los cambios:

```bash
cd ~/ejercicio-ddavalos
git pull
```

Luego recompila según el método con el que la estés corriendo:

- **Si usas Docker:**
  ```bash
  docker compose up -d --build
  ```
- **Si usas Node.js + PM2:**
  ```bash
  npm install
  npm --prefix client install
  npm run build
  pm2 restart ejercicio
  ```

---

## 3. Guía de Reinstalación desde Cero (por si formateas o cambias de Raspberry)

### A. Qué respaldar antes de borrar o cambiar de equipo
Solo necesitas guardar **2 cosas** (todo lo demás viene de GitHub):
1. `data/ejercicio.db` (tu historial de entrenamientos, rutinas, PRs y pesajes).
2. `.env` (tus credenciales `ADMIN_USER`, `ADMIN_PASS` y `JWT_SECRET`).

### B. Instalación limpia en Raspberry Pi
Requiere **Node.js `>= 22.13`** (usa `node:sqlite` nativo, sin compilar C++) o **Docker**.

```bash
git clone https://github.com/TU_USUARIO/ejercicio-ddavalos.git
cd ejercicio-ddavalos
cp .env.example .env
nano .env
```

En `.env` configura al menos:
```env
PORT=3020
HOST=0.0.0.0
NODE_ENV=production
COOKIE_SECURE=true
JWT_SECRET=pon-una-clave-larga-y-aleatoria
ADMIN_USER=ddavalos
ADMIN_PASS=tu_password_seguro
DB_PATH=./data/ejercicio.db
```

*(Si restauras un respaldo, copia tu `ejercicio.db` dentro de `./data/` antes de arrancar).*

#### Opción 1: Node.js + PM2 (Recomendado, ultra ligero)
```bash
npm install
npm --prefix client install
npm run build
pm2 start server/index.js --name ejercicio
pm2 save
pm2 startup
```

#### Opción 2: Docker Compose
```bash
docker compose up -d --build
```

---

## 4. Configuración Cloudflare Tunnel (`cloudflared`)

En `/etc/cloudflared/config.yml` (ver `deploy/cloudflared-config.example.yml`) agrega esta regla **antes** de `http_status:404`:

```yaml
- hostname: ejercicio.ddavalos.me
  service: http://192.168.0.196:3020
```

Reinicia el servicio de `cloudflared` y verifica en Cloudflare DNS que exista el registro `CNAME` `ejercicio` apuntando a `<TUNNEL_ID>.cfargotunnel.com` (con proxy activado).
