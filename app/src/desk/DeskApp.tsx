import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { CalendarPage } from '../pages/CalendarPage'
import { LeadDetailPage } from '../pages/LeadDetailPage'
import { LeadsPage } from '../pages/LeadsPage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { OrdersPage } from '../pages/OrdersPage'
import { ProductPage } from '../pages/ProductPage'
import { SettingsPage } from '../pages/SettingsPage'
import { TemplatesPage } from '../pages/TemplatesPage'
import { TodayPage } from '../pages/TodayPage'

export default function DeskApp() {
  useEffect(() => {
    document.documentElement.lang = 'zh-CN'
    document.documentElement.dir = 'ltr'
  }, [])

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<TodayPage />} />
        <Route path="templates" element={<TemplatesPage />} />
        <Route path="leads" element={<LeadsPage />} />
        <Route path="lead/:id" element={<LeadDetailPage />} />
        <Route path="product" element={<ProductPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
