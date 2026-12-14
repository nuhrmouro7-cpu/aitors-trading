import { describe, expect, it } from 'vitest'
import { lessonsPerWeek, mondayOf, programStatus, weekDayOf, daysText } from './program'
import type { StudyProgram } from './types'

const base: StudyProgram = { createdAt: '2026-12-14T10:00:00', updatedAt: '2026-12-14T10:00:00', why: '', goal: '', success: '', experience: '', days: ['L', 'X', 'V'], minutesPerDay: 30, timeSlot: 'tarde', markets: [], worry: '', ifSkip: '' }

describe('programa personal', () => {
  it('ritmo: 3 días × 30 min ≈ 4 lecciones por semana', () => {
    expect(lessonsPerWeek(base)).toBe(4)
    expect(lessonsPerWeek({ days: ['S'], minutesPerDay: 15 })).toBe(1)
  })
  it('lunes de la semana y día de la semana', () => {
    expect(mondayOf(new Date('2026-12-17T12:00:00')).getDate()).toBe(14)
    expect(mondayOf(new Date('2026-12-20T12:00:00')).getDate()).toBe(14)
    expect(weekDayOf(new Date('2026-12-14T12:00:00'))).toBe('L')
    expect(weekDayOf(new Date('2026-12-20T12:00:00'))).toBe('D')
  })
  it('fecha de fin y si va al día', () => {
    const s0 = programStatus(base, {}, new Date('2026-12-15T12:00:00'), 66)
    expect(s0.weeksTotal).toBe(17)
    expect(s0.expectedDone).toBe(0)
    expect(s0.todayIsStudyDay).toBe(false)
    const s2 = programStatus(base, { a: '2026-12-15T10:00:00', b: '2026-12-29T10:00:00' }, new Date('2026-12-30T12:00:00'), 66)
    expect(s2.weeksElapsed).toBe(2)
    expect(s2.expectedDone).toBe(8)
    expect(s2.diff).toBe(-6)
    expect(s2.doneThisWeek).toBe(1)
    expect(s2.todayIsStudyDay).toBe(true)
  })
  it('texto de los días', () => {
    expect(daysText(['L', 'X', 'V'])).toBe('lunes, miércoles y viernes')
    expect(daysText(['L', 'M', 'X', 'J', 'V', 'S', 'D'])).toBe('todos los días')
  })
})
