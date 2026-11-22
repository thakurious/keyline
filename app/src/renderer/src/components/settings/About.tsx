import { useEffect, useState } from 'react'
import credits from '@/audio/credits.json'
import { Button } from '@/components/ui/Button'

interface Info {
  version: string
  dataPath: string
  logPath: string
}

/** The version, where the player's data lives, and who the sounds belong to: what a person looks for when asking "which build is this". */
export function About() {
  const [info, setInfo] = useState<Info>()
  useEffect(() => {
    void window.keyline?.app.info().then(setInfo)
  }, [])
  const show = (what: 'data' | 'log' | 'licences') => void window.keyline?.app.show(what)
  const version = info?.version ?? __APP_VERSION__
  const [copied, setCopied] = useState(false)
  // The build details a person sends with a problem report; copied, never shown (audit S40).
  const copyDetails = () => {
    const v = window.keyline?.versions
    const text = [`Keyline ${version}`, v && `Electron ${v.electron}`, v && `Chrome ${v.chrome}`]
      .filter(Boolean)
      .join('\n')
    void navigator.clipboard
      ?.writeText(text)
      .then(() => setCopied(true))
      .catch(() => {})
  }
  return (
    <div className="flex flex-col gap-5">
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-body-sm">
        <dt className="text-ink-muted">Version</dt>
        <dd className="m-0 flex flex-wrap items-center gap-3">
          <span className="tabular-nums">Keyline {version}</span>
          <Button size="sm" variant="ghost" onClick={copyDetails}>
            {copied ? 'Copied' : 'Copy version details'}
          </Button>
        </dd>
        <dt className="text-ink-muted">Your data</dt>
        <dd className="m-0 break-all font-mono text-caption">{info?.dataPath ?? ''}</dd>
        <dt className="text-ink-muted">Updates</dt>
        <dd className="m-0">
          Keyline does not check for updates. To update, install the new version over this one; your progress
          and settings stay where they are.
        </dd>
        <dt className="text-ink-muted">Log</dt>
        <dd className="m-0 break-all font-mono text-caption">{info?.logPath ?? ''}</dd>
      </dl>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" onClick={() => show('data')}>
          Open the data folder
        </Button>
        <Button size="sm" onClick={() => show('log')}>
          Show the log file
        </Button>
        <Button size="sm" onClick={() => show('licences')}>
          Open the licence files
        </Button>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-body-sm font-semibold text-ink-muted">Sound credits</span>
        <ul className="m-0 flex max-w-measure list-none flex-col gap-2 p-0 text-body-sm text-ink-muted">
          {credits.map((c) => (
            <li key={c.id}>
              <strong className="font-semibold text-ink">{c.name}</strong> by {c.author} (
              {c.url ? (
                <a href={c.url} target="_blank" rel="noreferrer" className="text-sky">
                  {c.licence}
                </a>
              ) : (
                c.licence
              )}
              ): {c.covers}. {c.note}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
