import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { envResult } from '@/lib/env'
import { SetupRequired } from './SetupRequired'

const root = createRoot(document.getElementById('root')!)

if (!envResult.ok) {
  root.render(<SetupRequired issues={envResult.issues} />)
} else {
  // import dinâmico: o cliente Supabase só é criado com o ambiente válido
  void import('./App').then(({ App }) =>
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  )
}
