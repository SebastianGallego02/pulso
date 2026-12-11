/**
 * Colección JSON en localStorage, reutilizada por los repositorios de rutinas y sesiones.
 * Valida cada elemento con un type guard porque el almacenamiento puede contener
 * datos corruptos o de una versión anterior.
 */
export interface StorageCollection<T> {
  readAll(): T[]
  writeAll(items: readonly T[]): void
}

export function createStorageCollection<T>(
  storage: Storage,
  key: string,
  isItem: (value: unknown) => value is T,
): StorageCollection<T> {
  return {
    readAll() {
      const raw = storage.getItem(key)
      if (!raw) return []
      try {
        const parsed: unknown = JSON.parse(raw)
        return Array.isArray(parsed) ? parsed.filter(isItem) : []
      } catch {
        return []
      }
    },
    writeAll(items) {
      storage.setItem(key, JSON.stringify(items))
    },
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function isExerciseSetLike(value: unknown): boolean {
  return isRecord(value) && typeof value.weightKg === 'number' && typeof value.target === 'number'
}
