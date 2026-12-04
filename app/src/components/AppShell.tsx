import {
  BookOpen,
  CalendarClock,
  Package,
  Receipt,
  Settings,
  Sun,
  Users,
} from 'lucide-react'
import clsx from 'clsx'
import { useLiveQuery } from 'dexie-react-hooks'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { db } from '../db/database'
import { Badge } from './ui'

const navItems = [
  { to: '/desk', label: '今日', fullLabel: '今日行动台', icon: Sun },
  { to: '/desk/templates', label: '模板', fullLabel: '模板库', icon: BookOpen },
  { to: '/desk/leads', label: '客户', fullLabel: '客户', icon: Users },
  { to: '/desk/product', label: '产品', fullLabel: '产品与结账', icon: Package },
  { to: '/desk/settings', label: '设置', fullLabel: '设置', icon: Settings },
]

const secondaryItems = [
  {
    to: '/desk/calendar',
    label: '合规日历',
    icon: CalendarClock,
  },
  {
    to: '/desk/orders',
    label: '订单对账',
    icon: Receipt,
  },
]

function Brand() {
  return (
    <Link to="/desk" className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0e5a50] text-white shadow-[0_8px_20px_-10px_rgba(14,90,80,0.8)]">
        <span className="font-arabic text-[22px] leading-none">س</span>
      </span>
      <span className="min-w-0">
        <span className="block text-[15px] font-semibold tracking-tight text-ink">
          Salam Desk
        </span>
        <span className="block text-[11px] leading-4 text-ink/45">
          出海阿语销售工作台
        </span>
      </span>
    </Link>
  )
}

function DemoBanner() {
  const demoCount = useLiveQuery(
    () => db.leads.filter((lead) => Boolean(lead.demo) && !lead.deletedAt).count(),
    [],
    0,
  )

  if (!demoCount) return null

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ecd6a8] bg-[#fdf7e9] px-3.5 py-2.5 text-[12px] leading-5 text-[#7a4d0c]">
      <span>
        当前为演示数据（{demoCount} 位客户），不代表真实客户与成交。正式使用前请在设置中清空。
      </span>
      <Link
        to="/desk/settings"
        className="font-medium underline decoration-[#c99a45] underline-offset-2"
      >
        去设置
      </Link>
    </div>
  )
}

export function AppShell() {
  return (
    <div className="min-h-dvh bg-paper text-ink">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-[#e6ded0] bg-[#fffdf8] lg:flex">
        <div className="px-5 pb-5 pt-6">
          <Brand />
        </div>

        <nav className="flex-1 px-3">
          <p className="px-2 pb-2 text-[10px] font-medium uppercase tracking-[0.16em] text-ink/35">
            工作台
          </p>
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/desk'}
                className={({ isActive }) =>
                  clsx(
                    'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors',
                    isActive
                      ? 'bg-[#e3efeb] text-[#0e5148]'
                      : 'text-ink/60 hover:bg-black/[0.03] hover:text-ink',
                  )
                }
              >
                <item.icon size={17} />
                {item.fullLabel}
              </NavLink>
            ))}
          </div>

          <p className="px-2 pb-2 pt-5 text-[10px] font-medium uppercase tracking-[0.16em] text-ink/35">
            日历与账目
          </p>
          <div className="flex flex-col gap-1">
            {secondaryItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  clsx(
                    'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors',
                    isActive
                      ? 'bg-[#e3efeb] text-[#0e5148]'
                      : 'text-ink/60 hover:bg-black/[0.03] hover:text-ink',
                  )
                }
              >
                <item.icon size={17} />
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>

        <div className="border-t border-[#eee6d9] px-5 py-4">
          <p className="text-[11px] leading-5 text-ink/40">
            数据默认只存在本机浏览器。
            <br />
            所有业务时间按利雅得时间计算。
          </p>
        </div>
      </aside>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[#e6ded0] bg-[#f6f2ea]/92 px-4 py-3 backdrop-blur-md lg:hidden">
          <Brand />
          <Badge tone="sand">利雅得 UTC+3</Badge>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-4 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
          <DemoBanner />
          <Outlet />
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e2dacd] bg-[#fffdf8]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/desk'}
              className={({ isActive }) =>
                clsx(
                  'flex flex-col items-center gap-1 py-2 text-[10px] font-medium transition-colors',
                  isActive ? 'text-[#0e5a50]' : 'text-ink/45',
                )
              }
            >
              <item.icon size={19} />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
