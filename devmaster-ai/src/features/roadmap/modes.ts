import { FLAT_LESSONS } from '../learning/courses'
import { topicById } from '../mastery/topics'
import { TOPIC_LINKS } from './meta'
import { htmlLessonById } from '../html/content'
import { cssLessonById } from '../css/content'
import { jsLessonById } from '../js/content'
import type { Command } from '../learning/courseTypes'

export interface ModeInfo { theory: string | null; threeD: string | null; practical: string | null }
export interface Modes {
  lesson?: { id: string; title: string; modes: ModeInfo }
  mastery?: { id: string; name: string; modes: ModeInfo }
  html?: { id: string; title: string; modes: ModeInfo; verified: boolean }
  css?: { lessons: { id: string; title: string; modes: ModeInfo }[]; verified: boolean }
  js?: { lessons: { id: string; title: string; modes: ModeInfo }[]; verified: boolean }
  loose?: boolean
}

const VISUAL_LABEL: Record<string, string> = {
  process: 'process scene + inspector', selector: 'selector matcher', cascade: 'cascade steps', boxmodel: 'exploded 3D box model', flex: 'flexbox axes lab',
  grid: 'grid tracks lab', responsive: 'viewport lab', positioning: 'stacking-order lab', animation: 'timeline lab', inspector: 'computed-style inspector',
}

const runnable = (cmds: Command[]) => cmds.filter((c) => c.run && !c.destructive).length

// What exists for a roadmap topic, derived from the real lesson / interview-topic data. null = that mode does not exist.
export function modesFor(topicName: string): Modes {
  const link = TOPIC_LINKS[topicName]
  if (!link) return {}
  const out: Modes = { loose: link.loose }
  const l = link.lesson ? FLAT_LESSONS.find((x) => x.id === link.lesson) : undefined
  if (l) {
    const run = runnable(l.commands)
    out.lesson = { id: l.id, title: l.title, modes: {
      theory: l.steps.length ? `${l.steps.length} steps` : null,
      threeD: l.scene.nodes.length ? `${l.scene.nodes.length} clickable components` : null,
      practical: l.commands.length ? `${run} runnable in browser, ${l.commands.length - run} copy-only` : null,
    } }
  }
  const h = link.html ? htmlLessonById(link.html) : undefined
  if (h) {
    out.html = { id: h.id, title: h.title.en, verified: !!link.verified, modes: {
      theory: h.theory.sections.length ? `${h.theory.sections.length} sections, English + Hinglish` : null,
      threeD: h.visual.demoHtml ? (h.visual.scene ? `DOM tree lab + ${h.visual.scene.nodes.length}-component 3D process` : 'DOM tree lab (real parser)') : null,
      practical: h.practice.checks.length ? `${h.practice.checks.length} task checks in a sandboxed editor` : null,
    } }
  }
  const cl = (link.css ?? []).map((id) => cssLessonById(id)).filter((x): x is NonNullable<typeof x> => !!x)
  if (cl.length) {
    out.css = { verified: !!link.verified, lessons: cl.map((x) => ({ id: x.id, title: x.title.en, modes: {
      theory: x.theory.sections.length ? `${x.theory.sections.length} sections, English + Hinglish` : null,
      threeD: `interactive ${VISUAL_LABEL[x.visual.kind] ?? 'visual'}`,
      practical: x.practice.checks.length ? `${x.practice.checks.length} checks on browser-computed styles` : null,
    } })) }
  }
  const jl = (link.js ?? []).map((id) => jsLessonById(id)).filter((x): x is NonNullable<typeof x> => !!x)
  if (jl.length) {
    out.js = { verified: !!link.verified, lessons: jl.map((x) => ({ id: x.id, title: x.title.en, modes: {
      theory: x.theory.sections.length ? `${x.theory.sections.length} sections, English + Hinglish` : null,
      threeD: `interactive ${x.visual.kind} lab, checked against a real run`,
      practical: x.practice.checks.length ? `${x.practice.checks.length} checks that run your code in a sandbox` : null,
    } })) }
  }
  const m = link.mastery ? topicById(link.mastery) : undefined
  if (m) {
    const run = runnable(m.demo.commands)
    out.mastery = { id: m.id, name: m.name, modes: {
      theory: m.theory.definition ? 'definition, internals, answers' : null,
      threeD: m.scene.nodes.length ? `${m.scene.nodes.length} clickable components` : null,
      practical: m.demo.commands.length ? `${run} runnable in browser, ${m.demo.commands.length - run} copy-only` : null,
    } }
  }
  return out
}
