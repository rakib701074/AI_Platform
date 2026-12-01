import { ACADEMY_LESSONS } from './academy'
import { ALL_TOPICS } from './roadmap'
import { COURSES } from '../features/learning/courses'

export interface LessonRef { id: string; title: string; category: string }

export const ALL_LESSONS: LessonRef[] = [
  ...COURSES.flatMap((c) => c.modules.flatMap((m) => m.lessons.map((l) => ({ id: l.id, title: l.title, category: `Course: ${c.title}` })))),
  ...ALL_TOPICS.filter((t) => t.status === 'available').map((t) => ({ id: t.id, title: t.name, category: `Roadmap: ${t.category}` })),
  ...ACADEMY_LESSONS.map((l) => ({ id: l.id, title: l.title, category: l.category })),
]

export const lessonTitle = (id: string) => ALL_LESSONS.find((l) => l.id === id)?.title ?? id
