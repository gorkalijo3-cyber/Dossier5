# DOSSIER 5: guía de instalación y de juego

## 1. GitHub
Descomprime el zip. Crea un repositorio y sube **el contenido** de la carpeta (`package.json` en la raíz). Mejor con GitHub Desktop, que conserva las carpetas y omite lo de `.gitignore`. No subas ningún `.env`.

## 2. Supabase
1. Crea un proyecto.
2. SQL Editor: ejecuta, en este orden, `supabase/schema.sql`, `supabase/push.sql` y `supabase/online.sql`, cada uno una sola vez.
3. Authentication: activa Email y Anonymous sign-ins. Para probar, desactiva Confirm email.
4. Copia Project URL, clave anon (publishable) y clave service_role (secret).

## 3. Claves de avisos
Con Node instalado: `npx web-push generate-vapid-keys`.

## 4. Netlify
Importa el repositorio y añade estas variables:

| Variable | Valor | Secreta |
|---|---|---|
| VITE_SUPABASE_URL | Project URL | no |
| VITE_SUPABASE_ANON_KEY | anon / publishable | no |
| SUPABASE_SERVICE_ROLE_KEY | service_role / secret | sí |
| VITE_VAPID_PUBLIC_KEY | clave pública VAPID | no |
| VAPID_PRIVATE_KEY | clave privada VAPID | sí |
| VAPID_SUBJECT | mailto:tu@correo.com | no |
| GROQ_API_KEY | para los bots: clave gratuita de console.groq.com, sin tarjeta | sí |

Vuelve a desplegar.

## 5. Últimos ajustes
- Supabase > Authentication > URL Configuration: tu dirección de Netlify en Site URL y Redirect URLs.
- Regístrate y ejecuta: `update public.profiles set is_admin=true where email='tu@correo.com';`
- Google (opcional): crea un cliente OAuth web en Google Cloud con la URI que muestra Supabase y copia ID y secreto en Supabase.

## Jugar sin conexión
Abre la web una vez con internet y añádela a la pantalla de inicio.
- **Un móvil:** el Jefe mantiene pulsado para ver la clave, escribe la pista y pasa el móvil.
- **Dos móviles:** en el segundo, Expediente > escribe la clave de 4 letras > Abrir clave > "Este móvil es del Jefe". La pista se dice en voz alta y se escribe en el móvil de la mesa.
- No hay bots sin conexión.

## Jugar online
1. Credencial: entra (vale como invitado).
2. Online > Crear sala > Invitar.
3. Cada uno elige puesto y alguien pulsa Empezar.

- **Solo amigos:** "Empezar solo amigos". Cada equipo con gente necesita Jefe y Operativo; si el rival está vacío, destapa uno de sus agentes por turno (modo cooperativo).
- **Con bots:** "Empezar con bots" cubre todos los puestos libres. Si se agota el cupo gratuito, el bot pasa turno.

Los amigos solo necesitan el enlace de "Invitar": entran como invitados sin registrarse (activa Anonymous sign-ins).

## Para no pagar nada
Usa los planes Free de GitHub, Supabase, Netlify y Groq y no añadas tarjeta. Netlify da 300 créditos al mes y cada despliegue a producción gasta 15; si se acaban, la web se pausa hasta el mes siguiente. Sube los cambios juntos. El dominio gratuito es el `.netlify.app`.

## Avisos
Actívalos en Credencial. En iPhone, solo desde la app añadida a la pantalla de inicio (iOS 16.4+).
- Online: aviso al llegar tu turno o una pista, aunque la app esté cerrada.
- Recordatorio de partida a medias: unas 3 o 4 horas después, una vez. En partidas sin conexión requiere sesión iniciada e internet en la última jugada.

## Prueba antes de invitar a nadie
Crea una sala con dos móviles, juega un turno con uno de ellos cerrado y comprueba que llega el aviso. Los recordatorios solo funcionan en el despliegue publicado. Cada jugador online consulta la sala cada 4 segundos: vigila el consumo en Netlify.
