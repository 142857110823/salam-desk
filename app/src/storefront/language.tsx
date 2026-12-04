import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { storeCopy } from './copy'
import { StoreLangContext, type StoreLangValue } from './language-context'
import type { StoreLang } from './types'

const STORAGE_KEY = 'salam-store-lang'

function readInitialLanguage(): StoreLang {
  if (typeof window === 'undefined') return 'ar'
  const stored = window.localStorage.getItem(STORAGE_KEY)
  return stored === 'ar' || stored === 'en' || stored === 'zh' ? stored : 'ar'
}

export function StoreLangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<StoreLang>(readInitialLanguage)
  const rtl = lang === 'ar'

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
    window.localStorage.setItem(STORAGE_KEY, lang)
  }, [lang, rtl])

  const value = useMemo<StoreLangValue>(
    () => ({ lang, rtl, setLang, t: storeCopy[lang] }),
    [lang, rtl],
  )

  return <StoreLangContext.Provider value={value}>{children}</StoreLangContext.Provider>
}
