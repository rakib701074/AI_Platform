export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced'

export interface Lesson {
  id: string
  title: string
  body: string // Hinglish explanation
  code?: string
  lang?: string
}

export interface AcademySection {
  title: string
  lessons: Lesson[]
}

export interface AcademyConfig {
  title: string
  subtitle: string
  tools: string[]
  sections: AcademySection[]
}

export interface Topic {
  id: string
  name: string
  hinglish: string
  difficulty: Difficulty
  status: 'available' | 'planned'
  exercise: string
  code?: string
}

export interface RoadmapCategory {
  id: string
  title: string
  topics: Topic[]
}

export interface Activity {
  id: string
  text: string
  at: number
}
