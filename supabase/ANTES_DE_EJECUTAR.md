# Antes de ejecutar la migración

1. Confirmar en Supabase → Authentication → Users que el administrador usa el UUID `b80aa178-e974-418e-8da1-93a97e41d393`.
2. Revisar en Table Editor si ya existen `club_teams`, `youth_categories` o `fixtures`. La migración está escrita para convivir con el primer modelo de fixture incluido en este repositorio, pero si esas tablas fueron creadas manualmente con otras columnas o restricciones, detenerse y revisar antes.
3. Ejecutar `migrations/20261215_club_fixtures_and_admin.sql` en SQL Editor.
4. Comprobar que aparecen las tablas `club_admins`, `club_teams`, `youth_categories`, `fixtures` y `club_settings`, y el bucket `club-crests`.
5. Crear sesión con el usuario administrador y probar `/login` y `/admin`.

No insertar socios, pagos ni datos personales. Este módulo no implementa todavía esas funciones.
