import { createApp } from 'vue'
import App from './App.vue'
import EmptyGame from './EmptyGame.vue'
import './style.css'

createApp(App).component('EmptyGame', EmptyGame).mount('#app')
