import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'
import './styles/portal.css'
import './styles/app.css'
import './styles/impressao.css'

createApp(App).use(router).mount('#app')
