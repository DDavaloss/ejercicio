# Ejercicios (`ejercicio.tudominio.com`)

Aplicación web personal de entrenamiento, progresiones de calistenia, seguimiento de Planet Fitness / Action Black y recomposición corporal, optimizada para correr en **Raspberry Pi (`IP_LOCAL_DE_TU_PI`)** en el puerto **`3020`** detrás de **Cloudflare**.

---

## Características Principales
- **Unidades duales siempre visibles:** captura por defecto en `lb` y `mi` con conversión instantánea a `kg` y `km` en toda la app.
- **Tema Día / Noche automático:** cambia automáticamente según la hora local del dispositivo donde abres el navegador (Día `7:00–18:59`, Noche `19:00–6:59`), con selector manual (`Auto | Día | Noche`).
- **Planes precargados:**
  - **Plan Principal (6 días):** Lun–Mié Bloque A (Smith, máquinas y poleas en Planet Fitness) + Jue–Sáb Bloque B (calistenia, Matrix Connexus/TRX y metabólico) + Domingo descanso, con RIR, alternativas y protocolo de calentamiento.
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

## 2. Actualizar la App en tu Raspberry Pi (`IP_LOCAL_DE_TU_PI`)

Conéctate por SSH a tu Raspberry Pi, entra a la carpeta del proyecto y descarga los cambios:

```bash
cd ~/ejercicio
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
git clone https://github.com/TU_USUARIO/ejercicio-ddavalos.git ejercicio
cd ~/ejercicio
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
ADMIN_USER=TU_USUARIO
ADMIN_PASS=TU_PASSWORD_SEGURO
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
- hostname: ejercicio.tudominio.com
  service: http://IP_LOCAL_DE_TU_PI:3020
```

Reinicia el servicio de `cloudflared` y verifica en Cloudflare DNS que exista el registro `CNAME` `ejercicio` apuntando a `<TUNNEL_ID>.cfargotunnel.com` (con proxy activado).

---

## 5. Registro de Cambios Recientes
- **Programa 6 días Planet Fitness México:** Catálogo ampliado a 55 ejercicios (Smith, poleas, Matrix Connexus/TRX, Matrix Glute, Prone Leg Curl, banco romano, Captain's Chair, cuerda de batalla) y 6 rutinas Lunes–Sábado (Bloque A carga + Bloque B calisténico/metabólico) con RIR objetivo, alternativas, insignia `Hoy toca` y protocolo desplegable de preparación física (10–15 min).
- **Tema Día / Noche automático:** Modo `Auto` según la hora local del dispositivo del navegador (`7:00–18:59` Día, `19:00–6:59` Noche) con selector manual `Auto | Día | Noche`.
- **Nombre e inicio de sesión:** Título actualizado a **Ejercicios**, sin subtítulo de grasa y con campo de usuario vacío en el login (`placeholder="admin"`).
- **Báscula en `kg (lb)` + 13 métricas Fit 8S:** La sección **Báscula** muestra **Métrico (`kg`)** como principal y **`(lb)`** entre paréntesis (con selector a `lb (kg)`), cubriendo las 13 métricas (incluyendo músculos esqueléticos, masa ósea y edad metabólica). Además, cada nivel de **Calistenia** indica exactamente en qué estación de tu Planet Fitness practicarlo (Matrix Connexus, Torre Captain's Chair, Máquina Asistida y Smith).
- **55 animaciones únicas con doble vista (`Lado` y `Frente`):** Cada uno de los 55 ejercicios tiene su propia animación biomecánica (sin repeticiones) mostrando en sincronía la **Vista de Lado** y la **Vista de Frente** (con selector `Ambas | Lado | Frente` y guía de postura/simetría).
- **Pestaña Nutrición y Cita con Nutriólogo:** Metas editables de calorías/macros/pasos (`8,000–10,000` acumulados), proyección hacia `12%` grasa conectada a tus pesajes, guía práctica de comidas (arroz en crudo, mantequilla, claras sin yema, colación y cena), importación CSV VeSync en español (`Tiempo` y `DD/MM/AAAA`) corregida y checklist interactivo de preguntas y respuestas para tu consulta nutricional.
