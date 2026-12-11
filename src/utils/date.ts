/** Utilidades de fecha (hora local), sin dependencias externas. */

const MS_PER_DAY = 86_400_000

export function startOfDay(date: Date): Date {
  const copy = new Date(date)
  copy.setHours(0, 0, 0, 0)
  return copy
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + days)
  return copy
}

/** Semana de lunes a domingo, como en el calendario español. */
export function startOfWeek(date: Date): Date {
  const day = startOfDay(date)
  const daysSinceMonday = (day.getDay() + 6) % 7
  return addDays(day, -daysSinceMonday)
}

export function isSameDay(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() === startOfDay(b).getTime()
}

/** Días naturales entre dos fechas (redondeado para tolerar cambios de horario). */
export function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / MS_PER_DAY)
}
