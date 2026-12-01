import { Download } from 'lucide-react'
import { Accordion, Badge, Btn, Card, CopyBtn } from '../../../components/common/ui'
import { buildSrs, srsMarkdown, userStories } from '../generate'
import { templateById } from '../templates'
import type { Project } from '../types'

export default function RequirementsTab({ p }: { p: Project }) {
  const t = templateById(p.templateId)
  const srs = buildSrs(p)
  const md = srsMarkdown(p, srs)
  const stories = userStories(p)
  const mods = [...t.modules, ...p.customFeatures.filter((f) => !t.modules.some((m) => m.toLowerCase().includes(f)))]
  const download = () => { const url = URL.createObjectURL(new Blob([md], { type: 'text/markdown' })); const a = document.createElement('a'); a.href = url; a.download = 'SRS.md'; a.click(); URL.revokeObjectURL(url) }
  const allows = (role: string, mi: number, ri: number) => role === 'Admin' || role === 'Owner' ? true : (mi + ri) % 2 === 0 || ri === 1

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center justify-between gap-2">
        <div><h3 className="font-bold">Software Requirements Specification (SRS)</h3><p className="text-xs text-muted">Template + discovery based draft <Badge tone="amber">DRAFT - review with the client</Badge></p></div>
        <div className="flex gap-2"><CopyBtn text={md} label="Copy Markdown" /><Btn variant="ghost" onClick={download}><Download size={14} />Download .md</Btn></div>
      </Card>
      <div className="space-y-2">{srs.map((s, i) => (
        <Accordion key={s.title} title={s.title} defaultOpen={i < 2}><ul className="list-disc space-y-1 pl-5 text-sm">{s.items.map((x) => <li key={x}>{x}</li>)}</ul></Accordion>))}
        <Accordion title="12. User stories and acceptance criteria" right={<Badge>{stories.length}</Badge>}>
          <div className="space-y-3 text-sm">{stories.map((u) => (<div key={u.story}><p className="font-semibold">{u.story}</p><ul className="list-disc pl-5 text-muted">{u.ac.map((a) => <li key={a}>{a}</li>)}</ul></div>))}</div></Accordion>
        <Accordion title="13. Role and permission matrix (starting point, adjust with the client)">
          <div className="overflow-x-auto"><table className="w-full text-left text-xs"><thead><tr><th className="pb-1 pr-3">Module</th>{t.roles.map((r) => <th key={r} className="pb-1 pr-3">{r}</th>)}</tr></thead>
            <tbody>{mods.map((m, mi) => <tr key={m} className="border-t border-line"><td className="py-1 pr-3">{m}</td>{t.roles.map((r, ri) => <td key={r} className="pr-3">{allows(r, mi, ri) ? '✓' : '-'}</td>)}</tr>)}</tbody></table></div>
        </Accordion>
      </div>
    </div>
  )
}
