import type { JsFixture, JsLesson } from '../types'
import { FIXTURES_1, LESSONS_1 } from './lessons1'
import { FIXTURES_2, LESSONS_2 } from './lessons2'

// Beginner -> Advanced order. Every lesson has Theory, an interactive lab whose model is checked against a real run, a sandboxed editor
// with checks that run the learner's own code, Show-me steps and a quiz.
export const JS_LESSONS: JsLesson[] = [...LESSONS_1, ...LESSONS_2]
export const JS_FIXTURES: Record<string, JsFixture> = { ...FIXTURES_1, ...FIXTURES_2 }
export const jsLessonById = (id: string | undefined) => JS_LESSONS.find((l) => l.id === id)
