import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { language } from './i18n'
import { AuthProvider } from './auth/AuthContext'
import { LoadingProvider } from './components/LoadingContext'

const rootElement = document.getElementById('root')!;
const app = (
    <LoadingProvider>
      <AuthProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AuthProvider>
    </LoadingProvider>
);

const prerenderedRoute = rootElement.getAttribute('data-prerendered-route');
const currentRoute = window.location.pathname.replace(/\/$/, '') || '/';
const shouldHydrate = language === 'en' && rootElement.hasChildNodes() && (
  prerenderedRoute === currentRoute ||
  (currentRoute === '/' && prerenderedRoute === '/index') ||
  (currentRoute === '/index' && prerenderedRoute === '/')
);

if (shouldHydrate) {
  delete document.documentElement.dataset.translating
  ReactDOM.hydrateRoot(rootElement, app);
} else {
  if (prerenderedRoute) rootElement.replaceChildren()
  rootElement.removeAttribute('data-prerendered-route')
  ReactDOM.createRoot(rootElement).render(app);
}
