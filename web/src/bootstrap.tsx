import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { pathLanguage } from './i18n/paths'
import { normalizePath } from './config/routes'
import { AuthProvider } from './auth/AuthContext'
import { LoadingProvider } from './components/LoadingContext'

const rootElement = document.getElementById('root')!;
const app = (
    <LoadingProvider>
      <AuthProvider>
        <BrowserRouter basename={pathLanguage(location.pathname) === 'ru' ? '/ru/' : '/'}>
          <App />
        </BrowserRouter>
      </AuthProvider>
    </LoadingProvider>
);

const prerenderedRoute = rootElement.getAttribute('data-prerendered-route');
const shouldHydrate = prerenderedRoute && rootElement.hasChildNodes() &&
  normalizePath(prerenderedRoute) === normalizePath(location.pathname)

if (shouldHydrate) {
  ReactDOM.hydrateRoot(rootElement, app);
} else {
  if (prerenderedRoute) rootElement.replaceChildren()
  rootElement.removeAttribute('data-prerendered-route')
  ReactDOM.createRoot(rootElement).render(app);
}
