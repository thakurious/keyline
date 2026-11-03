import { useEffect } from 'react'
import { useSettings } from '@/stores/settings'

const KEY = 'keyline.settings'

/**
 * Keeps a copy of the settings in the database, where backups reach and where a lost browser profile can be recovered
 * from: with no settings in the browser's storage but some in the database, the database's are used.
 */
export function SettingsBridge() {
  useEffect(() => {
    const api = window.keyline?.settings
    if (!api) return
    let timer: number | undefined
    const save = () => {
      const json = localStorage.getItem(KEY)
      if (json) void api.save(json).catch(() => {})
    }
    void (async () => {
      if (localStorage.getItem(KEY) === null) {
        const stored = await api.load().catch(() => null)
        if (stored) {
          localStorage.setItem(KEY, stored)
          await useSettings.persist.rehydrate()
        }
      } else save()
    })()
    const off = useSettings.subscribe(() => {
      window.clearTimeout(timer)
      timer = window.setTimeout(save, 600)
    })
    return () => {
      off()
      window.clearTimeout(timer)
    }
  }, [])
  return null
}
