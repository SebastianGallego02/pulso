import type { ExerciseMetric, RoutineExercise } from '@/types/workout'
import { currentLocale, t } from '@/i18n'
import type { AppLocale } from '@/services/preferencesStorage'
import { daysBetween } from './date'

/**
 * Formateo de textos de la UI, centralizado para que todas las pantallas digan lo mismo.
 * Las palabras salen de vue-i18n y las fechas de `Intl` en el idioma activo.
 */

// El diseño usa separador de miles con coma y decimales con punto ("4,940 kg", "72.5 kg")
// en ambos idiomas, como las apps de entrenamiento.
const numberFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

interface DateFormatters {
  weekday: Intl.DateTimeFormat
  month: Intl.DateTimeFormat
  time: Intl.DateTimeFormat
}

const dateFormatters = new Map<AppLocale, DateFormatters>()

function formatters(): DateFormatters {
  const locale = currentLocale()
  let cached = dateFormatters.get(locale)
  if (!cached) {
    cached = {
      weekday: new Intl.DateTimeFormat(locale, { weekday: 'short' }),
      month: new Intl.DateTimeFormat(locale, { month: 'short' }),
      time: new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
    }
    dateFormatters.set(locale, cached)
  }
  return cached
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function shortName(formatter: Intl.DateTimeFormat, date: Date): string {
  return formatter.format(date).replace('.', '')
}

export function formatKg(value: number): string {
  return `${numberFormatter.format(value)} kg`
}

export function formatLoad(weightKg: number): string {
  return weightKg === 0 ? t('format.bodyweight') : formatKg(weightKg)
}

export function formatTarget(target: number, metric: ExerciseMetric): string {
  return metric === 'time' ? t('format.seconds', { n: target }) : t('format.reps', { n: target })
}

export function formatEstimatedMinutes(minutes: number): string {
  return `~${minutes} min`
}

/** "48 min" o "2h 18m". */
export function formatDuration(totalSeconds: number): string {
  const minutes = Math.round(totalSeconds / 60)
  if (totalSeconds <= 0) return '0 min'
  if (minutes < 1) return '<1 min'
  if (minutes < 60) return `${minutes} min`
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

/** Cronómetro: "07:05" o "1:02:09". */
export function formatClock(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const mmss = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  return hours > 0 ? `${hours}:${mmss}` : mmss
}

/** "Isquiosurales · 4 series · Descanso 90 s". */
export function describeExercise(
  exercise: Pick<RoutineExercise, 'primaryMuscle' | 'sets' | 'restSeconds'>,
): string {
  return [
    exercise.primaryMuscle,
    t('count.sets', exercise.sets.length),
    t('format.rest', { n: exercise.restSeconds }),
  ].join(' · ')
}

function formatRange(values: readonly number[], format: (value: number) => string): string {
  const min = Math.min(...values)
  const max = Math.max(...values)
  if (min === max) return format(min)
  // "120–130 kg": la unidad se escribe una sola vez, al final.
  const [, unit = ''] = format(max).match(/^[\d.,]+(.*)$/) ?? []
  return `${numberFormatter.format(min)}–${format(max).replace(unit, '')}${unit}`
}

/**
 * Resumen de la tarjeta plegada: "Cuádriceps · 3 series · 16 kg · 10 reps".
 * La carga se omite si todo es peso corporal; los rangos se muestran como "120–130 kg".
 */
export function describeExerciseTargets(
  exercise: Pick<RoutineExercise, 'primaryMuscle' | 'sets' | 'metric'>,
): string {
  const parts = [exercise.primaryMuscle, t('count.sets', exercise.sets.length)]
  if (exercise.sets.length === 0) return parts.join(' · ')

  const weights = exercise.sets.map((set) => set.weightKg)
  if (weights.some((weight) => weight > 0)) parts.push(formatRange(weights, formatKg))
  parts.push(formatRange(exercise.sets.map((set) => set.target), (target) => formatTarget(target, exercise.metric)))

  return parts.join(' · ')
}

/** "Hoy", "Ayer" o "Mié 9 dic" ("Wed 9 Dec" en inglés). */
export function formatDayLabel(date: Date, now: Date = new Date()): string {
  const diff = daysBetween(date, now)
  if (diff === 0) return t('format.today')
  if (diff === 1) return t('format.yesterday')
  const { weekday, month } = formatters()
  return `${capitalize(shortName(weekday, date))} ${date.getDate()} ${shortName(month, date)}`
}

export function formatTime(date: Date): string {
  return formatters().time.format(date)
}

/** "hoy", "ayer" o "hace 5 días". */
export function formatRelativeDays(iso: string, now: Date = new Date()): string {
  const diff = daysBetween(new Date(iso), now)
  if (diff <= 0) return t('format.todayLower')
  if (diff === 1) return t('format.yesterdayLower')
  return t('format.daysAgo', { n: diff })
}

/** "Dic 2026". */
export function formatMonthYear(date: Date): string {
  return `${capitalize(shortName(formatters().month, date))} ${date.getFullYear()}`
}
