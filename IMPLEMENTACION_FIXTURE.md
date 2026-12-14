# Cambios acordados: fixture y portada

## Primera división
- El panel administra el campeonato completo: 19 fechas y 10 partidos por fecha (190 encuentros).
- La vista pública permite elegir la fecha y ver los 10 partidos con escudos, localía, día/horario, estado y resultado.
- El backend debe impedir guardar una fecha incompleta cuando se marque como completa.

## Infanto Juveniles
- Se administra un solo fixture por jornada: únicamente el partido de Atlético Sampacho.
- El calendario es común a Sub 17, Sub 15, Sub 13 y categorías 2015–2020 (o los nombres que tengan en ese momento).
- Los nombres se editan desde administración conservando el identificador de cada categoría.

## Portada
- Próximo partido de Primera.
- Último partido jugado de Primera con marcador final.
- Próximo partido de Inferiores.
- Los escudos se muestran junto a ambos equipos.
- Los bloques se calculan con las fechas y estados guardados; no se cargan por separado.

## Alcance de este paquete
Se agregan los modelos TypeScript, funciones para seleccionar próximos/últimos partidos y una migración SQL de referencia. El sitio todavía conserva el prototipo original dentro de un iframe: estos modelos aún no están conectados a la interfaz ni a Supabase. La migración es una propuesta y NO debe ejecutarse hasta revisar el esquema existente y diseñar las políticas RLS y validaciones del servidor.
