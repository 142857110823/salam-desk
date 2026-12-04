import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-ink/35">
        404
      </p>
      <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-ink">
        页面不存在
      </h1>
      <p className="mt-2 max-w-sm text-[13px] leading-6 text-ink/50">
        地址可能写错了，或者该页面已经移动。回到今日行动台继续。
      </p>
      <Link
        to="/desk"
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[#0e5a50] px-4 text-sm font-medium text-white"
      >
        <ArrowLeft size={15} />
        返回今日行动台
      </Link>
    </div>
  )
}
