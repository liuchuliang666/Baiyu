import { createApp } from 'vue'
import App from './App.vue'
import EmptyGame from './EmptyGame.vue'
import './style.css'
import './web.css'

document.documentElement.classList.toggle('web', !window.party)

createApp(App).component('EmptyGame', EmptyGame).mount('#app')
