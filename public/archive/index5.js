// editor in web worker self-contained
const c = document.getElementById("c")
const ctx = c.getContext("2d")

// WORKER
const workerCodePrefix = `
const listeners = {}
const on = (type, listener) => {
 postMessage({ name: "worker-on", type })
 if (listeners[type] === undefined) listeners[type] = []
 listeners[type].push(listener)
}
addEventListener('message', ({ data }) => {
 if (data.name === "worker-on-response") {
  listeners[data.type].map(f => f(data.e))
 }
})
`
// HOST
const workerListeners = new Map()
const makeWorker = scriptStr => {
 const worker = new Worker(
  URL.createObjectURL(
   new Blob([`${workerCodePrefix}${scriptStr}`], {
    type: "application/javascript",
   })
  ),
  { type: "module" }
 )

 workerListeners.set(worker, [])

 const keyEvent = ({ key, metaKey, shiftKey }) => ({
  key,
  metaKey,
  shiftKey,
 })
 const pointerEvent = ({ offsetX, offsetY }) => ({
  offsetX,
  offsetY,
 })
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
 worker.onmessage = ({ data }) => {
  if (data.name === "worker-on") {
   if (
    workerListeners
     .get(worker)
     .some(({ type }) => type === data.type)
   )
    return

   const listener = e =>
    worker.postMessage({
     name: "worker-on-response",
     type: data.type,
     e: events[data.type](e),
    })
   addEventListener(data.type, listener)
   workerListeners
    .get(worker)
    .push({ type: data.type, listener })
  }
  if (data.name === "worker-copy") {
   navigator.clipboard.writeText(data.str)
  }
 }
 return worker
}

const deleteWorker = worker => {
 worker.terminate()
 workerListeners
  .get(worker)
  .map(({ type, listener }) =>
   removeEventListener(type, listener)
  )
 workerListeners.delete(worker)
}

const w = makeWorker(`
addEventListener('message', async ({ data }) => {
 if (data.name === "offscreen-transfer") {
 const url = new URL( "./editor.js", data.baseURI)
    const textEditor = await import(url)
  const c = data.canvas
  const ctx = c.getContext('2d')

  const t = textEditor.make('hi',console.log,on)

  
  requestAnimationFrame(draw)
  function draw() {
   requestAnimationFrame(draw)

   ctx.clearRect(0,0,c.width,c.height)
   
   t.draw(ctx, 0, 0)
  }
 }
})
//  on('keydown',e=>console.log('nice', e.key))
`)
const canvas = document.createElement("canvas")
canvas.width = 500
canvas.height = 500
const offscreen = canvas.transferControlToOffscreen()
w.postMessage(
 {
  name: "offscreen-transfer",
  baseURI: document.baseURI,
  canvas: offscreen,
 },
 [offscreen]
)
w.onerror = console.error

anim()
function anim() {
 requestAnimationFrame(anim)

 ctx.clearRect(0, 0, c.width, c.height)

 ctx.drawImage(canvas, 0, 0)
}
