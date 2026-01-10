// editor in web worker
const c = document.getElementById("c")
const ctx = c.getContext("2d")
// make things crispy
const dpr = window.devicePixelRatio
const h = c.height
const ww = c.width
c.width = ww * dpr
c.height = h * dpr
c.style.width = ww + "px"
c.style.height = h + "px"
// ctx.scale(dpr, dpr)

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
// HOST
let sandboxed = null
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

 const keyEvent = e => {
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
  return {
   offsetX,
   offsetY,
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
 worker.addEventListener("message", async ({ data }) => {
  if (data.name === "worker-on") {
   if (
    workerListeners
     .get(worker)
     .some(({ type }) => type === data.type)
   )
    return

   const listener = e => {
    worker.postMessage({
     name: "on-response",
     type: data.type,
     e: events[data.type](e),
    })
   }
   addEventListener(data.type, listener)
   workerListeners
    .get(worker)
    .push({ type: data.type, listener })
  }
  if (data.name === "worker-editor-copy") {
   navigator.clipboard.writeText(data.str)
  }
  if (data.name === "worker-editor-on-save") {
   const newSandboxed = runSandboxedCodeInWorker(data.str)
   await newSandboxed.ready
   if (sandboxed !== null) {
    deleteWorker(sandboxed.worker)
   }
   sandboxed = newSandboxed
  }
 })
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

function runSandboxedCodeInWorker(str) {
 const worker = makeWorker(`
addEventListener('message', async ({ data }) => {
 if (data.name === "offscreen-transfer") {
  const c = data.canvas
  const ctx = c.getContext('2d')
  const w = c.width
  const h = c.height
  ctx.scale(${dpr}, ${dpr})
  const anim = (f) => {
   let t = 0
   loop()
   function loop() {
    requestAnimationFrame(loop)
    ctx.clearRect(0,0,c.width,c.height)
    f(t)
    t++
   }
  }
  const k = {}
  on('keydown',e=>(k[e.key]=true))
  on('keyup',e=>(delete k[e.key]))
  let m = [0,0]
  on('pointermove',e=>(m=[e.offsetX,e.offsetY]))
  let mouseDown = false
  on('pointerdown',e=>(mouseDown = true))
  on('pointerup',e=>(mouseDown = false))
  ${str}
  postMessage('worker-ready')
 }
})`)
 const canvas = document.createElement("canvas")
 canvas.width = 1000
 canvas.height = 1000
 const offscreen = canvas.transferControlToOffscreen()
 worker.postMessage(
  {
   name: "offscreen-transfer",
   baseURI: document.baseURI,
   canvas: offscreen,
  },
  [offscreen]
 )
 w.onerror = console.error
 const ready = new Promise(resolve => {
  worker.onmessage = resolve
 })
 return { canvas, worker, ready }
}

const w = makeWorker(`
addEventListener('message', async ({ data }) => {
 if (data.name === "offscreen-transfer") {
 const url = new URL( "./editor.js", data.baseURI)
    const textEditor = await import(url)
  const c = data.canvas
  const ctx = c.getContext('2d')
  ctx.scale(${dpr}, ${dpr})

  const onsave = str=>postMessage({
    name: 'worker-editor-on-save',
    str
  })
  const t = textEditor.make(\`
ctx.scale(${dpr}, ${dpr})

ctx.fillStyle='red'
anim(t=>{
  ctx.fillRect(t,t,10,10)
})
// hit ⌘s to run!
\`,onsave,on)

  requestAnimationFrame(draw)
  function draw() {
   requestAnimationFrame(draw)

   ctx.clearRect(0,0,c.width,c.height)
   
   t.draw(ctx, 0, 0)
  }
 }
})
`)
const canvas = document.createElement("canvas")
canvas.width = 1000
canvas.height = 1000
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
 ctx.beginPath()
 ctx.rect(0, 0, 1000, 1000)
 ctx.stroke()

 if (sandboxed !== null) {
  ctx.drawImage(sandboxed.canvas, 1000, 0)
  ctx.beginPath()
  ctx.rect(1000, 0, 1000, 1000)
  ctx.stroke()
 }
}
