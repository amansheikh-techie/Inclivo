import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'
import hi from './hi.json'
import te from './te.json'
import ta from './ta.json'
import kn from './kn.json'
import mr from './mr.json'
import bn from './bn.json'

const savedLanguage = localStorage.getItem('inclivo_lang') || 'en'

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
    te: { translation: te },
    ta: { translation: ta },
    kn: { translation: kn },
    mr: { translation: mr },
    bn: { translation: bn },
  },
  lng: savedLanguage,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
})

i18n.on('languageChanged', (lng) => {
  localStorage.setItem('inclivo_lang', lng)
  document.documentElement.lang = lng
})

export default i18n
