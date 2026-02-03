import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      myForms: 'My Forms',
      monitor: 'Monitor',
      templates: 'Templates',
      settings: 'Settings',
      newForm: 'New Form',
      login: 'Login',
      register: 'Register',
      logout: 'Logout',
      mySite: 'My Site',
    },
  },
  es: {
    translation: {
      myForms: 'Mis Formularios',
      monitor: 'Monitor',
      templates: 'Plantillas',
      settings: 'Configuración',
      newForm: 'Nuevo Formulario',
      login: 'Iniciar sesión',
      register: 'Registrarse',
      logout: 'Cerrar sesión',
      mySite: 'Mi Sitio',
    },
  },
  fr: {
    translation: {
      myForms: 'Mes formulaires',
      monitor: 'Surveiller',
      templates: 'Modèles',
      settings: 'Paramètres',
      newForm: 'Nouveau formulaire',
      login: 'Connexion',
      register: 'Inscription',
      logout: 'Déconnexion',
      mySite: 'Mon site',
    },
  },
  de: {
    translation: {
      myForms: 'Meine Formulare',
      monitor: 'Monitor',
      templates: 'Vorlagen',
      settings: 'Einstellungen',
      newForm: 'Neues Formular',
      login: 'Anmelden',
      register: 'Registrieren',
      logout: 'Abmelden',
      mySite: 'Meine Seite',
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
