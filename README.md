# ejercicio.ddavalos.me

Aplicación web personal de entrenamiento, progresiones de calistenia, seguimiento de Planet Fitness / Action Black y recomposición corporal (`16.6% → 12.0%` de grasa), optimizada para correr en **Raspberry Pi (`192.168.0.196`)** en el puerto **`3020`** detrás de **Cloudflare**.

## Características Principales
- **Unidades duales siempre visibles:** captura por defecto en `lb` y `mi` con conversión instantánea a `kg` y `km` en toda la app (ideal para aprender equivalencias en el gym).
- **Planes precargados:**
  - **Plan Principal (6 días):** Empuje / Tirón / Pierna+Core × 2 combinando calistenia al inicio + máquinas de Planet Fitness.
  - **Plan 2 (Full Body Calistenia):** para días en casa o alternar con clases de **Action Black**.
- **Academia de Calistenia desde Cero:** 4 rutas (Empuje, Tirón, Core, Pierna) con animaciones SVG integradas, técnica y desbloqueo automático de niveles.
- **Garmin Venu 2:** nombres exactos de Garmin Connect en cada ejercicio, modal **Vista Garmin** por rutina y script opcional `scripts/garmin_sync.py`.
- **Báscula Etekcity Fit 8S (VeSync):** importador CSV directo de VeSync + endpoint webhook (`/api/body/webhook`) listo para automatización desde **Apple Health + Atajos de iPhone**.

## Arranque Rápido en Raspberry Pi (`192.168.0.196:3020`)

### Opción 1: Node.js + PM2 (Recomendado, ultra ligero)
Requiere Node.js `>= 22.13` (usa `node:sqlite` nativo, sin compilar dependencias C++):

```bash
cp .env.example .env
# Edita .env con tu JWT_SECRET, ADMIN_USER, ADMIN_PASS y COOKIE_SECURE=true en HTTPS

npm install
npm --prefix client install
npm run build

# Probar directo:
npm start
# O dejar corriendo con PM2:
pm2 start server/index.js --name ejercicio
pm2 save
```

### Opción 2: Docker Compose
```bash
cp .env.example .env
docker compose up -d --build
```

## Configuración Cloudflare Tunnel (`cloudflared`)
Agrega en tu `config.yml` (ver `deploy/cloudflared-config.example.yml`):

```yaml
- hostname: ejercicio.ddavalos.me
  service: http://192.168.0.196:3020
```

Y crea un registro DNS `CNAME` en Cloudflare para `ejercicio` apuntando a tu túnel (`<TUNNEL_ID>.cfargotunnel.com`), igual que `gastos.ddavalos.me`.
