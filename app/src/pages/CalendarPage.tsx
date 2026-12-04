import {
  CalendarClock,
  CheckCircle2,
  Info,
  Moon,
  ShieldAlert,
  Sun,
} from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { saveRule, saveSettings } from '../db/actions'
import { db } from '../db/database'
import { useNow } from '../hooks/useNow'
import {
  evaluateAt,
  getOutlook,
  getTodayPrayerWindows,
} from '../lib/rules'
import { formatRiyadh } from '../lib/time'
import { PageHeader } from '../components/PageHeader'
import { EvaluationCard } from '../components/StatusBadge'
import { Badge } from '../components/ui'

const confidenceLabels = {
  high: '高置信',
  medium: '中置信',
  low: '低置信',
} as const

export function CalendarPage() {
  const now = useNow(30_000)
  const rules = useLiveQuery(() => db.rules.toArray(), [], [])
  const settings = useLiveQuery(
    () => db.settings.toArray().then((items) => items[0]),
    [],
    undefined,
  )

  const strictness = settings?.strictness ?? 'normal'
  const ruleOrder = ['jummah', 'friday-morning', 'friday-afternoon', 'prayer', 'ramadan']
  const sortedRules = [...rules].sort(
    (a, b) =>
      (ruleOrder.indexOf(a.id) === -1 ? 99 : ruleOrder.indexOf(a.id)) -
      (ruleOrder.indexOf(b.id) === -1 ? 99 : ruleOrder.indexOf(b.id)),
  )
  const evaluation = evaluateAt(now, rules, strictness)
  const prayer = getTodayPrayerWindows(now)
  const outlook = useMemo(
    () => getOutlook(now, rules, strictness, 7),
    [now, rules, strictness],
  )

  const handleStrictness = async (value: 'normal' | 'strict') => {
    if (!settings) return
    await saveSettings({ ...settings, strictness: value })
  }

  return (
    <div>
      <PageHeader
        title="合规日历"
        description="所有时间均为利雅得时间（Asia/Riyadh，UTC+3）。规则来自原始截图与保守设定，尚未经当地宗教机构核实。"
        actions={
          <div className="inline-flex rounded-xl border border-[#d9cfbf] bg-white p-0.5">
            <button
              type="button"
              onClick={() => handleStrictness('normal')}
              className={`inline-flex h-8 items-center gap-1.5 rounded-[10px] px-3 text-[12px] font-medium transition-colors ${
                strictness === 'normal'
                  ? 'bg-[#e3efeb] text-[#0e5148]'
                  : 'text-ink/50 hover:text-ink'
              }`}
            >
              <Sun size={13} />
              宽松
            </button>
            <button
              type="button"
              onClick={() => handleStrictness('strict')}
              className={`inline-flex h-8 items-center gap-1.5 rounded-[10px] px-3 text-[12px] font-medium transition-colors ${
                strictness === 'strict'
                  ? 'bg-[#fdf2ef] text-[#833024]'
                  : 'text-ink/50 hover:text-ink'
              }`}
            >
              <Moon size={13} />
              严格
            </button>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-4">
          <EvaluationCard evaluation={evaluation} now={now} />

          <section className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[14px] font-semibold text-ink">
                  今日礼拜时间
                </h2>
                <p className="mt-0.5 text-[11px] text-ink/40">
                  Umm Al-Qura 算法 · 每次礼拜开始后 30 分钟内不建议打扰
                </p>
              </div>
              <Badge tone={prayer.known ? 'green' : 'red'}>
                {prayer.known ? '已计算' : '未知'}
              </Badge>
            </div>

            {prayer.known ? (
              <div className="mt-3 overflow-hidden rounded-xl border border-[#eee6d9]">
                {prayer.windows.map((window, index) => (
                  <div
                    key={window.name}
                    className={`flex items-center justify-between gap-3 px-3.5 py-2.5 text-[12px] ${
                      index > 0 ? 'border-t border-[#f0e9dd]' : ''
                    }`}
                  >
                    <span className="flex items-center gap-2 text-ink/70">
                      <span className="font-arabic text-[15px] text-ink/60">
                        {window.name}
                      </span>
                      {window.nameZh}
                    </span>
                    <span className="tabular-nums text-ink/50">
                      {formatRiyadh(window.start, 'HH:mm')}–
                      {formatRiyadh(window.end, 'HH:mm')}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 rounded-xl bg-[#fdf2ef] px-3 py-2 text-[12px] text-[#833024]">
                礼拜时间计算失败，系统会降级为"建议避开 12:00–13:30"，不会静默放行。
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 sm:p-5">
            <h2 className="text-[14px] font-semibold text-ink">
              未来 7 天首个安全窗口
            </h2>
            <p className="mt-0.5 text-[11px] text-ink/40">
              从每天 08:00 开始寻找第一个完全未命中硬规则的时段。
            </p>
            <div className="mt-3 space-y-1.5">
              {outlook.map((day) => (
                <div
                  key={day.date.toISOString()}
                  className="flex items-center justify-between gap-3 rounded-lg bg-[#fbf8f2] px-3 py-2 text-[12px]"
                >
                  <span className="text-ink/60">
                    {formatRiyadh(day.date, 'M月d日 EEE', true)}
                  </span>
                  <span className="flex items-center gap-2">
                    {day.firstSafeAt ? (
                      <span className="tabular-nums text-[#23543e]">
                        {formatRiyadh(day.firstSafeAt, 'HH:mm')}
                      </span>
                    ) : (
                      <span className="text-[#833024]">24 小时内无窗口</span>
                    )}
                    <Badge
                      tone={
                        day.statusAtNoon === 'ready'
                          ? 'green'
                          : day.statusAtNoon === 'caution'
                            ? 'amber'
                            : 'red'
                      }
                    >
                      中午
                      {day.statusAtNoon === 'ready'
                        ? '可发'
                        : day.statusAtNoon === 'caution'
                          ? '谨慎'
                          : '禁发'}
                    </Badge>
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[14px] font-semibold text-ink">规则库</h2>
                <p className="mt-0.5 text-[11px] text-ink/40">
                  硬规则不可关闭；软规则可关闭，但发送时会留痕。
                </p>
              </div>
              <CalendarClock size={18} className="text-ink/25" />
            </div>

            <div className="mt-3 space-y-2.5">
              {sortedRules.map((rule) => (
                <div
                  key={rule.id}
                  className="rounded-xl border border-[#eee6d9] bg-white p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-ink">
                        {rule.label}
                        <Badge tone={rule.severity === 'hard' ? 'red' : 'amber'}>
                          {rule.severity === 'hard' ? '硬规则' : '软提醒'}
                        </Badge>
                        {rule.verified ? (
                          <Badge tone="green">
                            <CheckCircle2 size={10} />
                            已核实
                          </Badge>
                        ) : (
                          <Badge tone="neutral">未核实</Badge>
                        )}
                      </p>
                      <p className="mt-1 text-[11px] leading-5 text-ink/50">
                        {rule.description}
                      </p>
                      <p className="mt-1.5 text-[10px] leading-4 text-ink/35">
                        来源：{rule.source} · {confidenceLabels[rule.confidence]}
                      </p>
                    </div>
                    {rule.severity === 'hard' ? (
                      <Badge tone="red">强制启用</Badge>
                    ) : (
                      <label className="flex shrink-0 items-center gap-1.5 text-[10px] text-ink/40">
                        <input
                          type="checkbox"
                          checked={rule.enabled}
                          onChange={(event) =>
                            void saveRule({
                              ...rule,
                              enabled: event.target.checked,
                            })
                          }
                          className="h-4 w-4 accent-[#0e5a50]"
                        />
                        启用
                      </label>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#ecd6a8] bg-[#fdf7e9] p-4">
            <div className="flex items-start gap-2.5">
              <ShieldAlert size={17} className="mt-0.5 text-[#a86a12]" />
              <div className="text-[12px] leading-5 text-[#7a4d0c]/85">
                <p className="font-medium text-[#7a4d0c]">规则边界</p>
                <ul className="mt-1 space-y-1">
                  <li>聚礼 11:40–13:00 为保守硬规则，宁可不发。</li>
                  <li>周五上午、下午和每日礼拜为软规则；严格模式会升级为硬规则。</li>
                  <li>斋月白天只做提醒；具体起止以当地公告为准。</li>
                  <li>本工具不做教法解释，也不判断教派。</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4">
            <div className="flex items-start gap-2.5">
              <Info size={17} className="mt-0.5 text-ink/35" />
              <p className="text-[11px] leading-5 text-ink/45">
                如果实际聚礼时间与 11:40–13:00 不同，请以当地清真寺公告为准。
                本页数值用于提醒，不用于宗教判断。
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
