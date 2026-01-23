import './assets/main.css'
import 'primeicons/primeicons.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

import i18n from './locales/i18n'

import PrimeVue from 'primevue/config'
import primevueConfig from './lib/primevue'

import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Dialog from 'primevue/dialog'
import Message from 'primevue/message'
import DatePicker from 'primevue/datepicker'
import Tag from 'primevue/tag'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.use(i18n)

app.use(PrimeVue, primevueConfig)

app.component('PrimeButton', Button)
app.component('PrimeInputText', InputText)
app.component('PrimeDialog', Dialog)
app.component('PrimeMessage', Message)
app.component('PrimeDatePicker', DatePicker)
app.component('PrimeTag', Tag)

app.mount('#app')
