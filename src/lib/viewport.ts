import { ref } from 'vue'

const query = typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)') : null
const isMobile = ref(query?.matches ?? false)
query?.addEventListener('change', (e) => {
  isMobile.value = e.matches
})

/** Celular (até 767 px), como no briefing: uma coluna e menu inferior. */
export function useIsMobile() {
  return isMobile
}
