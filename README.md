# M1gx3ll — Portfolio

Portfolio estático en páginas independientes:

- `index.html`: inicio.
- `proyectos.html`: últimos repositorios públicos de GitHub.
- `sobre-mi.html`: foto y bio sincronizadas desde GitHub, más la edad calculada.
- `foro.html`: página de entrada a la comunidad Flarum y diseños de emblemas.
- `error/`: páginas HTML para errores 401, 403, 404, 429, 500 y 503, con estilos compartidos.

La bio, el avatar y los repositorios se consultan desde la API pública de GitHub al abrir la página y se refrescan cada cinco minutos.

## Conectar una comunidad Flarum

Flarum necesita su propio alojamiento compatible con PHP y una base de datos. **GitHub Pages solo sirve archivos estáticos**, así que no puede ejecutar Flarum, y Firebase Hosting tampoco sustituye su servidor PHP/MySQL.

1. El foro activo está alojado en [1x01.freeflarum.com](https://1x01.freeflarum.com/).
2. `foro.html` enlaza a `https://1x01.freeflarum.com` mediante `window.FLARUM_URL`.
3. Busca y activa **FoF Badges** en el catálogo de extensiones de FreeFlarum. Los tres emblemas de `foro.html` son propuestas visuales; configúralos y asígnalos desde la extensión. Si no aparece en el catálogo, consulta con el soporte de FreeFlarum si está disponible para tu foro.

Firebase App Check protege recursos de Firebase; por sí solo no protege las peticiones a Flarum. Se decidió usar los controles del hosting/Flarum, sin Cloudflare ni un proxy personalizado. Revisa y configura los límites anti-spam y de peticiones que ofrezca el servidor y las extensiones del foro.

### DuckDNS si alojas Flarum por tu cuenta

No necesitas DuckDNS mientras uses FreeFlarum. Esta opción solo aplica si migras el foro a un servidor propio en casa.

1. Crea una cuenta en [DuckDNS](https://www.duckdns.org/) y registra el subdominio que quieras.
2. Instala el actualizador oficial de DuckDNS en el equipo servidor para que el registro siga apuntando a tu IP pública. Mantén privado el token de DuckDNS; no lo subas a GitHub.
3. Configura el router para enviar TCP `80` y `443` al servidor web. No abras el puerto de MySQL/MariaDB (`3306`) a Internet.
4. Configura un proxy web con HTTPS válido (por ejemplo, Caddy o Nginx con un certificado de Let's Encrypt) y comprueba que el sitio es accesible como `https://tusubdominio.duckdns.org`.
5. Instala Flarum en ese host y coloca esa URL HTTPS en `window.FLARUM_URL` dentro de `foro.html`.

DuckDNS solo resuelve el nombre hacia tu IP: no aloja Flarum, no abre puertos y no proporciona HTTPS ni mitigación DDoS. Si tu proveedor usa CGNAT, el reenvío de puertos puede no funcionar; en ese caso necesitarás una IP pública o alojar el foro en un servidor externo. Alojarlo en casa también expone tu IP y tu red, así que mantén el sistema actualizado y limita el acceso con el firewall.

### Instalar las páginas de error

Copia la carpeta `error/` al directorio público de Flarum y configura el servidor web para servir esos archivos con sus códigos HTTP correspondientes (`ErrorDocument` en Apache o `error_page` en Nginx). Las páginas no se activan automáticamente por estar copiadas. FreeFlarum puede no permitir cambiar esta configuración de servidor; consulta con su soporte antes de subirlas.

## Perfil y edad

El portfolio usa el usuario `M1gx3ll` para cargar los datos públicos. La página de repositorios muestra los seis más recientemente actualizados y ofrece un enlace al perfil completo.

La edad se calcula en `script.js` con el cumpleaños indicado y se actualiza al visitar la página y cada medianoche mientras permanece abierta. La fecha no aparece escrita en pantalla, pero es visible en el código público del sitio; elimina o cambia el cálculo si prefieres no publicar ese dato.
