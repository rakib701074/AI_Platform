import LessonVisual from '../../learning/LessonVisual'
import { toScene } from '../../html/helpers'
import { useApp } from '../../../lib/AppState'
import type { CssLesson } from '../types'
import AnimationVisual from './Animation'
import BoxModelVisual from './BoxModel'
import CascadeVisual from './Cascade'
import FlexVisual from './Flex'
import GridVisual from './Grid'
import InspectorVisual from './Inspector'
import PositioningVisual from './Positioning'
import ResponsiveVisual from './Responsive'
import SelectorVisual from './Selector'

// 3D WORKING tab. Every visual is driven by the real browser engine (an iframe) and shows the numbers the engine reports.
// 3D is used only where depth explains something (box-model layers, paint/stacking order, the process scene).
export default function CssVisual({ lesson }: { lesson: CssLesson }) {
  const { lang } = useApp()
  switch (lesson.visual.kind) {
    case 'process': return <div className="space-y-4">{lesson.visual.scene && <LessonVisual scene={toScene(lesson.visual.scene, lang)} />}<InspectorVisual lesson={lesson} /></div>
    case 'boxmodel': return <BoxModelVisual />
    case 'cascade': return <CascadeVisual />
    case 'flex': return <FlexVisual />
    case 'grid': return <GridVisual />
    case 'responsive': return <ResponsiveVisual lesson={lesson} />
    case 'positioning': return <PositioningVisual />
    case 'animation': return <AnimationVisual />
    case 'selector': return <SelectorVisual lesson={lesson} />
    default: return <InspectorVisual lesson={lesson} />
  }
}
