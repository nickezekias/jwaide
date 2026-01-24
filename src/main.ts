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
import DataView from 'primevue/dataview' // New: For the contact list itself
import Select from 'primevue/select'
import Toolbar from 'primevue/toolbar'
import ToastService from 'primevue/toastservice'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.use(i18n)

app.use(PrimeVue, primevueConfig)

app.use(ToastService)

app.component('PrimeButton', Button)
app.component('PrimeInputText', InputText)
app.component('PrimeDialog', Dialog)
app.component('PrimeMessage', Message)
app.component('PrimeDatePicker', DatePicker)
app.component('PrimeTag', Tag)
app.component('PrimeDataView', DataView)
app.component('PrimeSelect', Select)
app.component('PrimeToolbar', Toolbar)

app.mount('#app')
