// WORKER
const workerCodePrefix = `
const listeners = {}
const on = (type, listener) => {
 postMessage({ name: "worker-on", type })
 if (listeners[type] === undefined) listeners[type] = []
 listeners[type].push(listener)
}
addEventListener('message', ({ data }) => {
 if (data.name === "on-response") {
  listeners[data.type].map(f => f(data.e))
 }
})
`
let focusedWorker = null
export const setFocusedWorker = w => {
 focusedWorker = w
}
const workerListeners = new Map()
/**
 * creates a worker from a scriptStr,
 * gives the worker script event listening capibilities,
 * provided via with the `on` function.
 */
export const makeWorker = (
 scriptStr,
 bounds,
 actions = {},
 on = addEventListener
) => {
 const worker = new Worker(
  URL.createObjectURL(
   new Blob([`${workerCodePrefix}${scriptStr}`], {
    type: "application/javascript",
   })
  )
  // { type: "module" } // gave more vague errors, disabling for now
 )

 workerListeners.set(worker, [])

 const keyEvent = e => {
  if (focusedWorker !== worker) return false
  const isRefresh = e.metaKey && e.key === "r"
  const isCopy = e.metaKey && e.key === "c"
  const isCut = e.metaKey && e.key === "x"
  const isPaste = e.metaKey && e.key === "v"
  if (!isRefresh && !isCopy && !isCut && !isPaste)
   e.preventDefault?.()
  const { key, metaKey, shiftKey } = e
  return {
   key,
   metaKey,
   shiftKey,
  }
 }
 const getBounds = () => {
  if (typeof bounds === "function") return bounds()
  else return bounds
 }
 const pointerEvent = e => {
  const { offsetX, offsetY, movementX, movementY } = e
  const { x, y, w, h } = getBounds()
  if (offsetX < x || offsetX > x + w) return false
  if (offsetY < y || offsetY > y + h) return false
  e.preventDefault?.()

  return {
   offsetX: offsetX - x,
   offsetY: offsetY - y,
   p: [offsetX - x, offsetY - y],
   movementX,
   movementY,
   movement: [movementX, movementY],
  }
 }
 const dataFromEvent = {
  keydown: keyEvent,
  keyup: keyEvent,
  pointerdown: pointerEvent,
  pointermove: pointerEvent,
  pointerup: pointerEvent,
  wheel: e => {
   const { offsetX, offsetY } = e
   const { x, y, w, h } = getBounds()
   if (offsetX < x || offsetX > x + w) return false
   if (offsetY < y || offsetY > y + h) return false
   e.preventDefault?.()
   return { deltaY: e.deltaY, deltaX: e.deltaX }
  },
  copy: e => ({}),
  cut: e => ({}),
  paste: e => ({
   text: e.text ?? e.clipboardData.getData("text"),
  }),
 }
 // for picking focus
 on("pointerdown", e => {
  const { offsetX, offsetY } = e
  const { x, y, w, h } = getBounds()
  if (offsetX < x || offsetX > x + w) return
  if (offsetY < y || offsetY > y + h) return
  focusedWorker = worker
 })
 worker.addEventListener("message", async ({ data }) => {
  if (data.name === "worker-on") {
   if (
    workerListeners
     .get(worker)
     .some(({ type }) => type === data.type)
   )
    return

   const listener = e => {
    const respe = dataFromEvent[data.type](e)
    if (respe !== false) {
     worker.postMessage({
      name: "on-response",
      type: data.type,
      e: respe,
     })
    }
   }
   on(data.type, listener, { passive: false })
   workerListeners
    .get(worker)
    .push({ type: data.type, listener })
  }

  if (actions[data.name]) actions[data.name](data)
 })
 return worker
}

export const deleteWorker = worker => {
 worker.terminate()
 workerListeners
  .get(worker)
  .map(({ type, listener }) =>
   removeEventListener(type, listener)
  )
 workerListeners.delete(worker)
}
