# Pulso — Workout Routine Builder

App para planificar rutinas de gimnasio, entrenarlas con cronómetro y revisar el historial.
Vue 3 (Composition API) + TypeScript estricto + Vuetify 3 + Vue Router + Vitest.
Diseño mobile-first ("Pulso"): en escritorio se muestra como una columna centrada de 480 px.

## Pantallas

| Ruta | Pantalla |
|---|---|
| `/` | **Inicio**: primero el carrusel de **programas** (Full Body, Upper/Lower, Push Pull Legs, Arnold Split) y debajo **Mis rutinas**, con los días de cada programa juntos y en orden |
| `/programas/:programId` | **Programa**: nivel, frecuencia, días con sus ejercicios (series × reps) y "Añadir al planificador", que crea una rutina editable por día |
| `/rutinas/nueva` · `/rutinas/:id/editar` | **Constructor**: nombre, etiquetas de enfoque, notas y ejercicios plegables con series (carga + reps o segundos), "Añadir serie" y chip de descanso (60/75/90/120 s). El catálogo se abre en una hoja inferior con búsqueda y filtro por grupo muscular |
| `/rutinas/:id` | **Detalle**: duración estimada, series totales, volumen (kg) y tabla de series por ejercicio |
| `/rutinas/:id/entrenar` | **Entrenamiento**: cronómetro, marcado de series y progreso; al finalizar se guarda en el historial |
| `/historial` | **Historial**: semana actual (L–D), meta semanal, totales, filtro por etiqueta y récords personales (PR) |

## Scripts

```bash
npm install
npm run dev        # servidor de desarrollo
npm run test:unit  # Vitest
npm run build      # type-check (vue-tsc) + build de producción
npm run lint
npm run illustrations  # regenera las ilustraciones de los ejercicios
npm run dev:phone      # servidor de desarrollo visible en tu red local (celular)
npm run preview:phone  # build de producción visible en tu red local (PWA sin conexión)
```

## Tema e idiomas

- **Modo claro / oscuro / sistema** en *Ajustes* (icono de engranaje en el inicio). El tema oscuro (`pulsoDark` en `src/plugins/vuetify.ts`) usa la misma paleta en tonos nocturnos; las ilustraciones se invierten para integrarse. En modo *Sistema* sigue en vivo al dispositivo.
- **Español / English** con [vue-i18n](https://vue-i18n.intlify.dev/): textos en `src/i18n/locales/` (`en.ts` tiene el tipo de `es.ts`, así que TypeScript avisa si falta una clave). Ejercicios, etiquetas y programas se traducen en `src/i18n/catalog.en.ts`. Por defecto se usa el idioma del dispositivo.
- Las preferencias se guardan en `localStorage` y se aplican antes del primer render (sin parpadeo).
- Los nombres que escribe el usuario (rutinas, notas) no se traducen; los de ejercicios del catálogo sí, aunque la rutina se creara en otro idioma.

## Probar en el celular (antes de publicar)

PC y celular en la **misma red Wi-Fi**:

1. `npm run preview:phone` (o `npm run dev:phone` para desarrollo con recarga en caliente).
2. Abre en el celular la URL *Network* que muestra la terminal, p. ej. `http://192.168.1.8:4173`.
3. Si no carga, permite Node.js en el **Firewall de Windows** (red privada).

Por HTTP en la red local la app funciona completa, pero el navegador **no activa el service worker ni deja instalarla** (exige HTTPS o `localhost`). Para probar la instalación en Android antes de publicar: conecta el celular por USB, abre `chrome://inspect/#devices` en el PC, activa *Port forwarding* `4173 → localhost:4173` y abre `http://localhost:4173` en el Chrome del celular. En iPhone, la instalación se prueba ya publicada.

## Publicar en Netlify

`netlify.toml` ya configura el build (`npm run build` → `dist`, Node 24), la redirección SPA y las cabeceras (sin caché para `sw.js` y el manifest, caché inmutable para `/assets`, cabeceras de seguridad). Opciones:

- **Desde Git** (recomendado): sube el proyecto a GitHub → Netlify → *Add new site* → *Import from Git*. Cada push publica una versión nueva.
- **Netlify CLI**: `npx netlify-cli deploy --build` (borrador) y `--prod` para producción.
- **Arrastrar y soltar**: `npm run build` y arrastra la carpeta `dist` a app.netlify.com/drop.

## PWA (instalable y sin conexión)

La app es una **Progressive Web App** gracias a [vite-plugin-pwa](https://vite-pwa-org.netlify.app/):

- **Manifest** (nombre, colores, `display: standalone`, atajos a *Nueva rutina* e *Historial*) e **iconos** (favicon, 192/512 px, *maskable* y *apple-touch-icon*) generados en el build a partir de `public/logo.svg` (`pwa-assets.config.ts`).
- **Service worker** (Workbox) que precarga toda la app: funciona **sin conexión** en cualquier ruta. Las fuentes de Google se cachean en el primer uso.
- **Aviso de actualización** (`PwaUpdatePrompt.vue`): *Pulso ya funciona sin conexión* la primera vez y *Hay una versión nueva · Actualizar* al publicar cambios.
- Respeta las zonas seguras (notch / barra de inicio) en modo app.

El service worker solo existe en el build. Para probarlo en local:

```sh
npm run build && npm run preview   # http://localhost:4173
```

Para instalarla en el móvil hay que publicarla en un hosting con **HTTPS** (Netlify, Vercel, GitHub Pages…). Android/Chrome: menú → *Instalar app*. iOS/Safari: Compartir → *Añadir a pantalla de inicio*. Los datos se guardan en cada dispositivo (localStorage) hasta conectar la API.

## Arquitectura

```
src/
├── types/workout.ts              # Modelo de dominio (contrato UI ↔ persistencia)
├── data/exercises.ts             # Catálogo mock tipado + estilo por grupo muscular
├── data/programs.ts              # Programas predefinidos (un día = una rutina)
├── i18n/                         # vue-i18n: textos es/en y traducción del catálogo
├── utils/                        # Funciones puras (sin Vue), cubiertas por tests
│   ├── routineMetrics.ts         #   resumen, volumen, validación, límites de series
│   ├── history.ts                #   estadísticas semanales y récords personales
│   ├── programs.ts               #   programa → rutinas, orden de "Mis rutinas"
│   ├── format.ts · date.ts       #   textos y fechas de la UI
├── services/                     # Patrón Repository (hoy localStorage)
│   ├── storageCollection.ts
│   ├── routineRepository.ts
│   └── sessionRepository.ts
├── composables/
│   ├── useRoutines.ts            # Rutinas guardadas + CRUD
│   ├── useRoutineDraft.ts        # Estado del formulario del constructor
│   ├── useWorkoutSession.ts      # Cronómetro y series de la sesión en curso
│   ├── useWorkoutHistory.ts      # Historial de sesiones
│   ├── useToast.ts
│   └── appContext.ts             # provide/inject del estado compartido
├── components/                   # Presentacionales: props + emits, sin estado global
├── views/                        # Una vista por ruta: conectan contexto y componentes
├── router/index.ts
├── plugins/vuetify.ts            # Tema "Pulso" con los tokens de color del diseño
└── styles/main.css               # Tipografía, espaciado y layout del diseño
```

### Decisiones

- **Vuetify para los controles, CSS propio para el layout.** Los colores del diseño son colores del tema de
  Vuetify (`bg-*`, `text-*`, `--v-theme-*`); la tipografía (Space Grotesk, Instrument Sans y Space Mono) y el
  espaciado son clases en `styles/main.css`.
- **Imágenes de ejercicios**: cada ejercicio tiene una ilustración propia en
  `public/images/exercises/<id>.svg`, con la paleta del diseño. Las genera `npm run illustrations`
  (`scripts/generate-exercise-illustrations.mjs`) a partir de una descripción de la pose. Para usar una
  foto real, copia el archivo (p. ej. `romanian-deadlift.webp`) en esa carpeta y añade
  `image: 'images/exercises/romanian-deadlift.webp'` a la entrada del catálogo en `src/data/exercises.ts`.
  Si una imagen no carga, `ExerciseThumb` muestra el icono del grupo muscular.
- **Mockups de referencia** en `public/resources/Mockups/`.
- **Las sesiones guardan una copia de la rutina**, así el historial no cambia si luego se edita o se borra la rutina.

### Cómo conectar NestJS + MongoDB

Los composables dependen de las interfaces `RoutineRepository` y `SessionRepository`, no de localStorage.
Basta con implementarlas con fetch (`GET/POST /routines`, `PUT/DELETE /routines/:id`, `GET/POST /sessions`)
y pasarlas en `createAppContext()`. Los métodos ya son asíncronos, así que la UI no cambia.
`RoutineInput` corresponde al DTO de creación y `RoutineExercise` a un subdocumento embebido.
