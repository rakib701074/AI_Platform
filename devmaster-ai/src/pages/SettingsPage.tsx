import { useState } from 'react'
import { Download, Moon, RotateCcw, Settings, Sun } from 'lucide-react'
import { Btn, Card, PageHeader } from '../components/common/ui'
import { LS_PREFIX } from '../hooks/useLocalStorage'
import { useApp } from '../lib/AppState'
import { LANGS } from '../lib/i18n'

export default function SettingsPage() {
  const { theme, toggleTheme, userName, setUserName, dailyGoal, setDailyGoal, resetAll, lang, setLang } = useApp()
  const [confirming, setConfirming] = useState(false)

  const exportData = () => {
    const data: Record<string, string | null> = {}
    Object.keys(localStorage).filter((k) => k.startsWith(LS_PREFIX)).forEach((k) => { data[k] = localStorage.getItem(k) })
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a'); a.href = url; a.download = 'devmaster-demo-data.json'; a.click(); URL.revokeObjectURL(url)
  }

  return (
    <>
      <PageHeader title="Settings" icon={Settings} subtitle="Preferences are saved in this browser (localStorage)" />
      <div className="grid max-w-3xl gap-4">
        <Card className="space-y-3">
          <h3 className="font-bold">Profile</h3>
          <label htmlFor="uname" className="text-sm">Display name</label>
          <input id="uname" value={userName} maxLength={30} onChange={(e) => setUserName(e.target.value || 'Developer')} className="w-full max-w-xs rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-brand" />
          <label htmlFor="goal" className="block text-sm">Daily learning goal (lessons): {dailyGoal}</label>
          <input id="goal" type="range" min={1} max={10} value={dailyGoal} onChange={(e) => setDailyGoal(+e.target.value)} className="accent-brand" />
        </Card>
        <Card className="flex items-center justify-between">
          <div><h3 className="font-bold">Theme</h3><p className="text-sm text-muted">Currently {theme}</p></div>
          <Btn variant="ghost" onClick={toggleTheme}>{theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}Switch to {theme === 'dark' ? 'light' : 'dark'}</Btn>
        </Card>
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="font-bold">Learning language</h3><p className="text-sm text-muted">Applies to pages that have both versions. Code, commands and technical terms always stay in English. Switching never resets progress.</p></div>
          <div className="flex gap-1" role="group" aria-label="Learning language">
            {LANGS.map((l) => <Btn key={l.id} variant={lang === l.id ? 'primary' : 'ghost'} onClick={() => setLang(l.id)}>{l.label}</Btn>)}
          </div>
        </Card>
        <Card className="space-y-3">
          <h3 className="font-bold">Demo data</h3>
          <p className="text-sm text-muted">Progress, notes, bookmarks, activity and theme live only in this browser. Resetting cannot be undone.</p>
          <div className="flex flex-wrap gap-2">
            <Btn variant="ghost" onClick={exportData}><Download size={14} />Export JSON</Btn>
            {!confirming ? <Btn variant="danger" onClick={() => setConfirming(true)}><RotateCcw size={14} />Reset all demo data</Btn> : (
              <>
                <Btn variant="danger" onClick={resetAll}>Yes, reset everything</Btn>
                <Btn variant="ghost" onClick={() => setConfirming(false)}>Cancel</Btn>
              </>
            )}
          </div>
        </Card>
      </div>
    </>
  )
}
