import type { Level, QPoint, Question } from '../types'
import type { SceneNode } from '../../learning/courseTypes'

export const P = (label: string, any: string[], explain: string, followUp?: string): QPoint => ({ label, any, explain, followUp })

export const Q = (id: string, level: Level, q: string, ideal: string, points: QPoint[], followUp: string): Question => ({ id, level, q, ideal, points, followUp })

export const N = (id: string, title: string, color: string, purpose: string, working: string, code: string, lang = 'text'): SceneNode => ({ id, title, color, purpose, working, code, lang })
