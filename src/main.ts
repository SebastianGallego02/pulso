import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import vuetify, { resolveThemeName } from './plugins/vuetify'
import { i18n } from './i18n'
import { APP_CONTEXT_KEY, createAppContext } from './composables/appContext'
import './styles/main.css'

/**
 * Colores fuera de la página: barra de estado del móvil (meta theme-color) y
 * controles nativos del navegador (scrollbars, selectores de fecha…) según el tema.
 */
function syncBrowserChrome(): void {
  const { dark, colors } = vuetify.theme.current.value
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors.surface ?? '#F8F9FF')
}

const app = createApp(App)

// Estado compartido por todas las pantallas (rutinas, historial, avisos y preferencias).
// Las preferencias aplican el tema y el idioma a Vuetify y a vue-i18n.
app.provide(
  APP_CONTEXT_KEY,
  createAppContext({
    setTheme: (preference) => {
      vuetify.theme.change(resolveThemeName(preference))
      syncBrowserChrome()
    },
    setFrameworkLocale: (locale) => {
      vuetify.locale.current.value = locale
    },
  }),
)

app.use(router).use(i18n).use(vuetify).mount('#app')
