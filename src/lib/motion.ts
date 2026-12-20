// Motion preference: the OS "reduce motion" setting, or the site's own switch in the nav
// (stored in localStorage, applied as html[data-motion="off"] by the script in layout.tsx before paint).
export const MOTION_EVENT = "motionchange"

export const systemReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

// Phones, data-saver browsers and low-memory devices: animated canvases drop to a still frame or a lower frame rate
export const liteDevice = () => {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number }
  return (
    window.matchMedia("(max-width: 820px)").matches ||
    nav.connection?.saveData === true ||
    (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4)
  )
}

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

// Runs before first paint (inlined in <head>): applies the saved motion choice. The intro plays on the
// first load in a browser tab unless motion is off; reloads in that tab and client navigation back skip it (Hero.tsx).
export const bootScript = `try{var d=document.documentElement;if(localStorage.getItem("motion")==="off")d.dataset.motion="off";var seen=false;try{seen=sessionStorage.getItem("intro")==="seen"}catch(e){}d.dataset.intro=d.dataset.motion||seen?"skip":"play"}catch(e){}`
