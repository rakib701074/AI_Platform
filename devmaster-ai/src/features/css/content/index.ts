import type { CssFixture, CssLesson } from '../types'
import { C1, C2, C3 } from './lessons1'
import { F1 } from './fixtures1'
import { C4, C5, C6, F2 } from './lessons2'
import { C7, C8, C9, F3 } from './lessons3'
import { C10, C11, C12, F4 } from './lessons4'
import { C13, C14, F5 } from './lessons5'

// Beginner -> Advanced order. Every lesson has Theory, a visual lab, a live HTML+CSS editor whose checks read browser-computed styles, Show-me steps and a quiz.
export const CSS_LESSONS: CssLesson[] = [C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14]
export const CSS_FIXTURES: Record<string, CssFixture> = { ...F1, ...F2, ...F3, ...F4, ...F5 }
export const cssLessonById = (id: string | undefined) => CSS_LESSONS.find((l) => l.id === id)
