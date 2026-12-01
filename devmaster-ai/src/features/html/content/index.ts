import type { HtmlLesson } from '../types'
import { L1, L2 } from './lessons1'
import { L3, L4 } from './lessons2'
import { L5, L6 } from './lessons3'
import { L7, L8 } from './lessons4'

// Beginner -> Advanced order. Every lesson here has Theory, a visual DOM lab, a live editor with checks, Show-me steps and a quiz.
export const HTML_LESSONS: HtmlLesson[] = [L1, L2, L3, L4, L5, L6, L7, L8]
export const htmlLessonById = (id: string | undefined) => HTML_LESSONS.find((l) => l.id === id)
