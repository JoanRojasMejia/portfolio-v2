# Portafolio v2

Sitio estático con Astro 7 y islas de Vue 3.5. No tiene base de datos. Node 20 o superior y pnpm 12 (versión fijada en `packageManager`).

## Cómo correrlo

```bash
pnpm install --frozen-lockfile
cp .env.example .env   # luego pega GITHUB_TOKEN y HEVY_API_KEY a mano
pnpm dev               # http://localhost:4321
pnpm build             # genera dist/ (13 páginas)
```

- El gestor es pnpm: no uses npm ni generes `package-lock.json`; el lockfile es `pnpm-lock.yaml`.

- `.env` está en `.gitignore`: nunca se sube ni se muestra su contenido.
- Sin claves el sitio igual funciona: la canción del hero sale de la API pública de ListenBrainz (usuario `joanrojas`, o `LISTENBRAINZ_USER`) y, si falla, muestra "ListenBrainz no disponible"; la sección Actividad se oculta si tampoco hay datos en `src/data/contributions-extra.json`, y sin `HEVY_API_KEY` (requiere Hevy Pro) no aparece el calendario de gimnasio en "Sobre mí".
- `/sonidos` existe solo en desarrollo (en producción redirige a `/`).

## Dónde vive cada cosa

- `src/pages/`: rutas (`index`, `caso/[id]`, `album`, `colophon`, `sonidos`) `api/now-playing` (canción de ListenBrainz en vivo; NowPlaying.vue la pide al cargar y cada 30 s) y `api/gym` (calendario de Hevy al día; AboutSection.vue lo pide una vez al cargar, con 10 min de caché en la CDN).
- `src/components/`: secciones de la portada (`*Section.vue`, orquestadas por `Portfolio.vue`) y páginas (`CasePage.vue`, `AlbumPage.vue`, `ColophonPage.vue`).
- `src/lib/data.ts`: proyectos, experimentos y bandas sonoras que se muestran en tarjetas y fichas.
- `src/lib/work-content.ts`: relatos completos de cada proyecto (fuente de los resúmenes).
- `src/lib/case-summary.ts`: textos cortos de cada página de caso.
- `src/lib/work-media.ts` y `public/assets/work/video/{id}/`: videos (teaser claro/oscuro, demo, recorrido) y sus pósters.
- `src/lib/i18n.ts`: todos los textos visibles en ES/EN.
- `src/lib/calendar.ts`: cuadrícula de 53 semanas que comparten los calendarios; `src/components/ContributionGraph.vue` la dibuja para una o varias fuentes (`series`).
- `src/lib/contributions.ts` y `src/data/contributions-extra.json`: calendario de Actividad (GitHub + conteos extra).
- `src/lib/hevy.ts`: días de gimnasio desde la API de Hevy, que se muestran en "Sobre mí" (dos letras del entreno en la celda; nombre y duración en el tooltip). La API limita las solicitudes (429), así que el resultado se guarda una hora en `node_modules/.cache/hevy.json` y se reutiliza si la API falla; bórralo para forzar datos nuevos.
- `scripts/export-codecommit.mjs`: exporta contribuciones de CodeCommit como `{ "AAAA-MM-DD": n }`, sin nombres de repos ni mensajes.
- `src/styles/global.css`: tokens de color y tipografía.

## Convenciones

- Todo texto visible va en español e inglés en `src/lib/i18n.ts`.
- Los comentarios del código se escriben en español.
- Los colores son tokens en `:root` de `src/styles/global.css`, con su versión en `:root[data-theme="dark"]`. El tema se cambia con `setTheme` en `src/lib/site.ts`.
- Las API keys se leen solo en build time, en el frontmatter de Astro (`import.meta.env` en `src/lib/contributions.ts` y `src/lib/hevy.ts`). Al cliente solo llegan los datos ya resueltos, nunca la clave. Las excepciones son `src/pages/api/now-playing.ts` y `src/pages/api/gym.ts` (`prerender = false`), que corren como funciones de Vercel en cada visita para que la canción y el gimnasio estén al día; `api/gym` también lee su clave solo en el servidor (ListenBrainz no necesita clave). Por esas rutas el proyecto usa el adapter `@astrojs/vercel`; el resto sigue siendo estático.
