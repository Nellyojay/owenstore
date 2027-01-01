import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import './index.css'
import { router } from './app/routes'
import { AuthenticationProvider } from './app/providers/authentication-provider'
import { StoreDataProvider } from './app/providers/store-data-provider'

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthenticationProvider>
      <StoreDataProvider>
        <RouterProvider router={router} />
      </StoreDataProvider>
    </AuthenticationProvider>
  </StrictMode>,
)
