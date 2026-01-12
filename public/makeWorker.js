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
const workerListeners = new Map()
export const makeWorker = (
 scriptStr,
 { x, y, w, h },
 actions = {}
) => {
 const worker = new Worker(
  URL.createObjectURL(
   new Blob([`${workerCodePrefix}${scriptStr}`], {
    type: "application/javascript",
   })
  ),
  { type: "module" }
 )

 workerListeners.set(worker, [])

 const keyEvent = e => {
  if (focusedWorker !== worker) return false
  const isRefresh = e.metaKey && e.key === "r"
  const isCopy = e.metaKey && e.key === "c"
  const isCut = e.metaKey && e.key === "x"
  const isPaste = e.metaKey && e.key === "v"
  if (!isRefresh && !isCopy && !isCut && !isPaste)
   e.preventDefault()
  const { key, metaKey, shiftKey } = e
  return {
   key,
   metaKey,
   shiftKey,
  }
 }
 const pointerEvent = e => {
  e.preventDefault()
  const { offsetX, offsetY } = e
  if (offsetX < x || offsetX > x + w) return false
  if (offsetY < y || offsetY > y + h) return false
  return {
   offsetX: offsetX - x,
   offsetY: offsetY - y,
  }
 }
 const events = {
  keydown: keyEvent,
  keyup: keyEvent,
  pointerdown: pointerEvent,
  pointermove: pointerEvent,
  pointerup: pointerEvent,
  copy: e => ({}),
  cut: e => ({}),
  paste: e => ({ text: e.clipboardData.getData("text") }),
 }
 addEventListener("pointerdown", e => {
  const { offsetX, offsetY } = e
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
    const respe = events[data.type](e)
    if (respe !== false) {
     worker.postMessage({
      name: "on-response",
      type: data.type,
      e: respe,
     })
    }
   }
   addEventListener(data.type, listener)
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
