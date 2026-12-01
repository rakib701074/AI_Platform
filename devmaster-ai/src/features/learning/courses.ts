import type { CourseDef, LessonDef, ModuleDef } from './courseTypes'
import { internetLesson } from './lessons/internet'
import { laravelLesson } from './lessons/laravel'
import { mysqlLesson } from './lessons/mysql'

// Add a new lesson by creating a LessonDef file and listing it in a module here. No other code changes needed.
export const COURSES: CourseDef[] = [
  {
    id: 'fullstack-foundations', title: 'Full-Stack Foundations',
    desc: 'Web, backend aur database ko 3D, diagram aur real commands ke saath seekho.',
    modules: [
      { id: 'web', title: 'Module 1: How the Web Works', desc: 'Browser se server tak.', lessons: [internetLesson] },
      { id: 'backend', title: 'Module 2: Laravel Backend', desc: 'Request lifecycle.', lessons: [laravelLesson] },
      { id: 'data', title: 'Module 3: MySQL Databases', desc: 'Tables aur relationships.', lessons: [mysqlLesson] },
    ],
    planned: ['Authentication and Sessions', 'REST APIs', 'Docker Basics', 'Deployment with Nginx'],
  },
]

export interface LessonRef { course: CourseDef; module: ModuleDef; lesson: LessonDef; index: number; flat: LessonDef[] }

export const FLAT_LESSONS: LessonDef[] = COURSES.flatMap((c) => c.modules.flatMap((m) => m.lessons))

export function findLesson(id: string | undefined): LessonRef | null {
  for (const course of COURSES) {
    const flat = course.modules.flatMap((m) => m.lessons)
    for (const module of course.modules) {
      const lesson = module.lessons.find((l) => l.id === id)
      if (lesson) return { course, module, lesson, index: flat.indexOf(lesson), flat }
    }
  }
  return null
}
