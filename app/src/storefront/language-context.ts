import { createContext, useContext } from 'react'
import type { StoreCopy } from './copy'
import type { StoreLang } from './types'

export interface StoreLangValue {
  lang: StoreLang
  rtl: boolean
  setLang: (lang: StoreLang) => void
  t: StoreCopy
}

export const StoreLangContext = createContext<StoreLangValue | null>(null)

export function useStoreLang(): StoreLangValue {
  const value = useContext(StoreLangContext)
  if (!value) throw new Error('useStoreLang must be used inside StoreLangProvider')
  return value
}
