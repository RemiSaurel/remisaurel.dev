import type { BuiltinCue, PlayOptions } from '@anaarsonist/ruido'
import { useLocalStorage } from '@vueuse/core'

// Module-scope singleton, same pattern as `useTetrisEasterEgg`: the mute toggle
// in the nav and every sound on the page share one on/off state.
let enabled: Ref<boolean> | undefined
let ruido: typeof import('@anaarsonist/ruido') | undefined

/** Master level (0 to 1): interface sounds stay discreet next to the page. */
const MASTER_VOLUME = 0.2

// Loaded as soon as the client boots (not on the first cue) so `play` can run
// synchronously inside the click, and the AudioContext is built on the first
// gesture instead of delaying the first sound.
if (import.meta.client) {
  Promise.all([
    import('@anaarsonist/ruido'),
    import('@anaarsonist/ruido/themes/wood'),
  ]).then(([module, { wood }]) => {
    ruido = module
    module.setVolume(MASTER_VOLUME)
    module.setTheme(wood)
    const warmUp = () => module.unlock()
    window.addEventListener('pointerdown', warmUp, { once: true, capture: true })
    window.addEventListener('keydown', warmUp, { once: true, capture: true })
  })
}

export function useSound() {
  enabled ??= useLocalStorage('sound-enabled', true)
  const isEnabled = enabled

  /**
   * Plays a ruido cue. No-op on the server or when muted. The library is
   * client-only, so it never lands in the SSR bundle or blocks first paint.
   */
  function play(name: BuiltinCue, opts?: PlayOptions) {
    if (import.meta.server || !isEnabled.value || !ruido)
      return
    ruido.play(name, opts)
  }

  function toggle() {
    isEnabled.value = !isEnabled.value
  }

  return {
    isEnabled,
    play,
    toggle,
  }
}
