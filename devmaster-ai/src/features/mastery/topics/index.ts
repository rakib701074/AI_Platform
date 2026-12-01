import type { TopicDef } from '../types'
import { docker } from './docker'
import { javascript } from './javascript'
import { laravel } from './laravel'
import { mysql } from './mysql'
import { react } from './react'
import { restapi } from './restapi'

export const TOPICS: TopicDef[] = [javascript, react, laravel, mysql, restapi, docker]
export const topicById = (id: string | undefined) => TOPICS.find((t) => t.id === id)
export const topicForRadar = (radarId: string) => TOPICS.find((t) => t.radarId === radarId)

// Honest coverage matrix of the technologies requested for Interview Mastery.
// 'available' = full content exists; 'planned' = not written yet (nothing is faked).
export const COVERAGE: { name: string; topicId?: string }[] = [
  { name: 'HTML' }, { name: 'CSS' }, { name: 'JavaScript', topicId: 'javascript' }, { name: 'TypeScript' },
  { name: 'React', topicId: 'react' }, { name: 'Next.js' }, { name: 'PHP' }, { name: 'Laravel', topicId: 'laravel' },
  { name: 'Python' }, { name: 'Node.js' }, { name: 'Java' }, { name: 'C#' },
  { name: 'MySQL', topicId: 'mysql' }, { name: 'PostgreSQL' }, { name: 'MongoDB' }, { name: 'Redis' },
  { name: 'REST APIs', topicId: 'rest-api' }, { name: 'Docker', topicId: 'docker' }, { name: 'Kubernetes' },
  { name: 'AWS' }, { name: 'AI / LLMs' },
]
