import { lazy, Suspense } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { LegalPage } from './pages/LegalPage'
import { BookPage } from './storefront/BookPage'
import { StoreLangProvider } from './storefront/language'
import { StoreHome } from './storefront/StoreHome'
import { StoreNotFound } from './storefront/StoreNotFound'
import { StoreShell } from './storefront/StoreShell'

const DeskApp = lazy(() => import('./desk/DeskApp'))

function DeskLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-paper text-[13px] text-ink/50">
      正在加载工作台…
    </div>
  )
}

export default function App() {
  return (
    <StoreLangProvider>
      <HashRouter>
        <Routes>
          <Route element={<StoreShell />}>
            <Route index element={<StoreHome />} />
            <Route path="book/:id" element={<BookPage />} />
            <Route path="privacy" element={<LegalPage kind="privacy" />} />
            <Route path="terms" element={<LegalPage kind="terms" />} />
            <Route path="*" element={<StoreNotFound />} />
          </Route>
          <Route
            path="desk/*"
            element={
              <Suspense fallback={<DeskLoading />}>
                <DeskApp />
              </Suspense>
            }
          />
        </Routes>
      </HashRouter>
    </StoreLangProvider>
  )
}
