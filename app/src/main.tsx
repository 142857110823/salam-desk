import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { seedIfEmpty } from './db/seed'
import { syncBuildVersion } from './version-check'

async function bootstrap() {
  await Promise.race([
    syncBuildVersion(),
    new Promise((resolve) => window.setTimeout(resolve, 1500)),
  ])

  try {
    await seedIfEmpty()
  } catch (error) {
    console.error('初始化本地数据失败', error)
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void bootstrap()
