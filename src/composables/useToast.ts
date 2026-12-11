import { reactive } from 'vue'

/** Mensaje flotante global ("Rutina guardada en tu planificador"). */
export function useToast() {
  const state = reactive({ visible: false, message: '' })

  function show(message: string): void {
    state.message = message
    state.visible = true
  }

  return { state, show }
}
