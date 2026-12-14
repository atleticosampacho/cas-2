# Club Atlético Sampacho — siguiente etapa de implementación

Aplicación Next.js con integración Supabase para el módulo inicial de fixture y administración autenticada.

## Qué incluye esta versión

- Portada pública que consulta en Supabase la próxima fecha de Primera, la próxima jornada de Inferiores y el último partido de Primera.
- Página pública `/fixture` con calendario agrupado por fecha.
- Login real mediante Supabase Auth en `/login`.
- Panel `/admin` protegido por sesión y por rol activo en `club_admins`.
- Carga manual de equipos, escudos (bucket `club-crests`), partidos y resultados.
- Edición de nombres de categorías Infanto Juveniles sin cambiar sus identificadores.
- Migración SQL con RLS: lectura pública de fixture/equipos/categorías y escritura solo para roles autorizados. El fixture de Inferiores exige que participe el equipo configurado como Club Atlético Sampacho.

## Qué todavía NO está terminado

Esta versión es una primera integración funcional del módulo de fixture, no el sitio institucional completo. Todavía faltan: noticias, contenido institucional, disciplinas, tablas automáticas calculadas desde resultados, socios/carnet/ cuotas/pagos, tienda, sponsors, gestión de documentos económicos, permisos finos por disciplina y pruebas integrales. No cargar datos personales ni financieros de socios.

El prototipo HTML anterior quedó guardado en `archive/` solo como referencia. Su login de demostración y `localStorage` no deben utilizarse con datos reales.

## Variables de entorno

Configurar en Vercel y en `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Nunca agregar `service_role` ni claves secretas a variables `NEXT_PUBLIC_` ni al repositorio.

## Preparación de Supabase

1. Revisar primero el SQL `supabase/migrations/20261215_club_fixtures_and_admin.sql`.
2. Confirmar que el UUID del administrador inicial coincide con el usuario autorizado de Auth antes de ejecutar el `INSERT` final.
3. Ejecutar la migración en Supabase SQL Editor.
4. En Auth, confirmar que el administrador puede iniciar sesión.
5. No crear cuentas con roles elevados para pruebas públicas.

La migración no toca tablas de socios, cuotas ni pagos. Aun así, debe revisarse contra el esquema actual antes de ejecutarse.

## Desarrollo local

Requiere Node.js 20.9 o posterior.

```bash
npm install
cp .env.example .env.local
# completar las dos variables públicas de Supabase
npm run dev
```

## Deploy

Importar el repositorio en Vercel, configurar las dos variables públicas y desplegar solo después de ejecutar la migración y probar login, lectura pública y escritura administrativa.
