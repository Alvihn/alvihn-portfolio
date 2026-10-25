// Motion preference: the OS "reduce motion" setting, or the site's own switch in the nav
// (stored in localStorage, applied as html[data-motion="off"] by the script in layout.tsx before paint).
export const MOTION_EVENT = "motionchange"

export const systemReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

export const motionOff = () => document.documentElement.dataset.motion === "off" || systemReducedMotion()

export function setMotion(on: boolean) {
  const root = document.documentElement
  if (on) delete root.dataset.motion
  else root.dataset.motion = "off"
  try {
    if (on) localStorage.removeItem("motion")
    else localStorage.setItem("motion", "off")
  } catch {}
  window.dispatchEvent(new Event(MOTION_EVENT))
}

// Runs before first paint (inlined in <head>): applies the saved motion choice and, if the intro has
// already played this visit (or motion is off), marks it skipped so the hero renders complete.
export const bootScript = `try{var d=document.documentElement;if(localStorage.getItem("motion")==="off")d.dataset.motion="off";d.dataset.intro=sessionStorage.getItem("intro-seen")||d.dataset.motion?"skip":"play"}catch(e){}`
