# Mondriam

Sitio bilingüe de arquitectura y tecnología. Vite, Three.js y JavaScript. El sitio sirve imágenes y fuentes locales. Cada proyecto admite un video local o un enlace externo.

## Abrir la página en esta computadora

Haz doble clic en **dist/index.html** para ver el sitio y los videos locales. Para probar YouTube como lo verá el visitante, ejecuta `npm run preview` después de compilar.

La demo de **Interactividad → Realidad virtual** se reproduce desde `public/oculus-rift-demo.mp4`. La compilación incluye el archivo en `dist`. Para verla sin conexión en otra computadora, copia la carpeta `dist` completa y abre su archivo `index.html`. El reproductor carga el MP4 solo al pulsar «Reproducir demo» u «Oculus Rift».

## Editar o reconstruir

Con Node.js 24, ejecuta en la carpeta del proyecto

```sh
npm ci
npm run dev
```

Para actualizar la versión de doble clic, ejecuta `npm run build`. El contenido de dist se regenera. En un clon nuevo hay que construir antes de abrir la versión local.

- `index.html` contiene la estructura y los textos principales.
- `src/main.js` contiene los proyectos, conceptos, traducciones e interacciones.
- `src/experience.js` controla el recorrido de la portada y la escultura de la marca en el cierre.
- `src/house.js` genera la maqueta de Casa Niebla. La silueta sigue el render y la profundidad, fachadas posteriores e interiores son interpretaciones conceptuales.
- `src/tower.js` genera la maqueta de demostración, independiente de los proyectos del estudio.
- `src/style.css` contiene la presentación adaptable.
- `public/` contiene los recursos web optimizados. El botón de contacto usa info@mondriam.com mediante el cliente de correo del visitante.

## Videos completos

Las copias locales de los proyectos son opcionales. Con los archivos de 1080p en `videos-locales` y los originales 4K en `Videos`, puedes cambiar la calidad en las fichas de Park Royale, Porto Cedros y Jacó Village al abrir `dist/index.html` por doble clic. Las dos carpetas deben estar junto a `dist`. Si falta el original 4K, el reproductor vuelve a 1080p.

En YouTube usa **Configuración → Calidad → 2160p** para Park Royale, Porto Cedros y Jacó Village en dispositivos compatibles. Nuevo ERC llega a 1080p. La pantalla completa se activa desde el propio reproductor.

En el sitio servido por HTTP o HTTPS, las seis fichas de proyectos reproducen sus videos completos desde el canal Mondriam Developments. El visitante también puede pulsar «Abrir en YouTube». La portada conserva el montaje independiente de 28 segundos sin sonido. Las carpetas Videos y videos-locales permanecen excluidas de Git y de la publicación.

El archivo `src/video-links.js` permite configurar cada proyecto de forma independiente. Las claves son `royale` (Park Royale), `porto` (Porto Cedros), `jaco` (Jacó Village), `erc` (Nuevo ERC), `expectativa` (Expectativa) y `respiro` (El Respiro). Un valor vacío utiliza el MP4 correspondiente en public. El reproductor se crea al abrir la ficha.

Para utilizar alojamiento externo, coloca el enlace de YouTube, el enlace de un archivo de Google Drive o una URL HTTPS directa a un MP4 entre las comillas de la clave correspondiente. El enlace quedará visible en la web. Evita usar credenciales o vínculos temporales. Si usas Drive, comparte el archivo como lector con cualquiera que tenga el enlace. En YouTube activa la inserción del video. El acceso oculto permite que cualquier persona con el enlace lo comparta.

Después de editar, vuelve a ejecutar `npm run build`. Comprueba los reproductores externos con `npm run preview` en una ventana privada. Al abrir el HTML por doble clic, la web busca cada copia en `videos-locales/<clave>.mp4`. Si falta, la portada del video enlaza al reproductor externo.

## GitHub Pages

El repositorio debe incluir el código, public, package.json, package-lock.json y .github. El archivo .gitignore excluye los originales pesados, dist y node_modules. Evita subir toda la carpeta con arrastrar y soltar.

En el repositorio configura **Settings → Pages → Source → GitHub Actions**. El flujo de .github/workflows/pages.yml construye y publica dist al subir cambios a main o al ejecutarlo desde Actions. También puedes alojar únicamente el contenido de dist en un servidor estático.

## Antes de publicar

Revisa los nombres editoriales Casa Niebla, Torre Órbita, Villa Palma y Foro Central y los permisos de uso de cada material. Las dos versiones oficiales del logo están en src/assets. La web no modifica el dominio ni el sitio anterior.

## Controles del sitio

En la portada desplázate o pulsa **Explorar en 3D**. Arrastra para girar la casa o usa el botón de giro. La maqueta corresponde a Casa Niebla, independientemente de la imagen del carrusel. Las cuatro primeras fichas permiten pasar del video a dos vistas fijas. Expectativa y El Respiro muestran el video completo.

En la torre puedes cambiar entre volumen y estructura, arrastrar para rotar o usar las flechas del teclado. Mueve **Corte** para ver una planta. El último punto restituye la torre completa. La M del cierre responde al puntero y se puede arrastrar.

Si el sistema indica que prefiere movimiento reducido, se omiten las transiciones de desplazamiento, la casa y la escultura. Si WebGL no está disponible, el sitio conserva las imágenes, el portafolio, los videos y el contacto.

## Estudio de luz

En la sección Estudio, el desplazamiento recorre la iluminación de las 16:00 a las 20:00. También se puede elegir la hora, reproducir la transición y comparar ambos extremos arrastrando el divisor. Los dos controles aceptan flechas, Inicio y Fin. Escape cierra la comparación.

La escena usa el render original del estudio y una variación nocturna generada con IA. Las horas son ilustrativas. La animación y los controles están en src/lighting.js y src/lighting.css.
