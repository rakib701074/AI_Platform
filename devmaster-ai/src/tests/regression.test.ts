import { describe, expect, it } from 'vitest'
import { EXAMPLES, initialDB, runSQL } from '../features/database-lab/engine'
import { runSqlDemo } from '../lib/runners'
import { buildSequence } from '../lib/sequence'
import { COURSES, findLesson, FLAT_LESSONS } from '../features/learning/courses'
import { NAV } from '../data/nav'
import { ALL_LESSONS } from '../data/lessons'

describe('existing features still work (regression)', () => {
  it('SQL engine runs every shipped example and enforces the foreign key', () => {
    let db = initialDB()
    for (const e of EXAMPLES) {
      const r = runSQL(e.sql, db)
      if (e.label === 'FK error') expect(r.error).toMatch(/FOREIGN KEY/)
      else expect(r.error).toBeUndefined()
      if (r.db) db = r.db
    }
  })
  it('lesson SQL practice check accepts the correct answer and rejects a wrong one', () => {
    const lesson = FLAT_LESSONS.find((l) => l.id === 'lsn-mysql')!
    const good = runSqlDemo("SELECT s.name FROM students s JOIN fees f ON f.student_id = s.id WHERE f.status = 'pending';")
    expect(lesson.practice.runner!.check(good.lines)).toBe(true)
    expect(lesson.practice.runner!.check(runSqlDemo('SELECT name FROM students;').lines)).toBe(false)
  })
  it('flow sequences: roundtrip returns, oneway does not', () => {
    expect(buildSequence(4, 'roundtrip')).toEqual([0, 1, 2, 3, 2, 1, 0])
    expect(buildSequence(3, 'oneway')).toEqual([0, 1, 2])
  })
  it('the 3 Learn & Visualize lessons are intact and findable', () => {
    expect(COURSES[0].modules.flatMap((m) => m.lessons).map((l) => l.id)).toEqual(['lsn-internet', 'lsn-laravel', 'lsn-mysql'])
    expect(findLesson('lsn-laravel')!.index).toBe(1)
    FLAT_LESSONS.forEach((l) => {
      expect(l.scene.nodes.length).toBeGreaterThan(4)
      expect(l.commands.some((c) => c.destructive && c.run)).toBe(false)
    })
    expect(ALL_LESSONS.some((l) => l.id === 'lsn-internet')).toBe(true)
  })
  it('all original pages remain in navigation, plus the new modules, with unique paths', () => {
    const paths = NAV.map((n) => n.path)
    expect(new Set(paths).size).toBe(paths.length)
    expect(paths).toEqual(expect.arrayContaining(['/', '/learn', '/radar', '/build', '/roadmap', '/visual-lab', '/coding-lab', '/mysql-lab', '/client-simulator', '/interview-mastery', '/settings']))
    expect(paths).toContain('/cloud')
    expect(paths).toContain('/html')
    expect(paths).toContain('/css')
    expect(NAV.length).toBe(39)
  })
})
