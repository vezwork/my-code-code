import { makeWorker } from "./makeWorker.js"
const dpr = window.devicePixelRatio

export function runSandboxed(str) {
 const worker = makeWorker(
  `
addEventListener('message', async ({ data }) => {
 if (data.name === "offscreen-transfer") {
  const c = data.canvas
  const ctx = c.getContext('2d')
  const dpr = ${dpr}
  const w = c.width/dpr
  const h = c.height/dpr
  const center = [w/2,h/2]
  ctx.scale(${dpr}, ${dpr})
  const clear = () => {
    ctx.save()
    ctx.resetTransform()
    ctx.clearRect(0,0,w*2,h*2)
    ctx.resetTransform()
    ctx.restore()
  }
  const dot = (x,y,r=1)=> {
   ctx.beginPath(); 
   ctx.arc(x,y,r, 0, 2 * Math.PI); 
   ctx.fill(); 
  }
  const line = (...ps)=> {
   ctx.beginPath(); 
   for (const p of ps) ctx.lineTo(...p)
   ctx.stroke(); 
  }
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
})`,
  { x: 500, y: 0, w: 500, h: 500 }
 )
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
 worker.onerror = console.error
 const ready = new Promise(resolve => {
  worker.onmessage = resolve
 })
 return { canvas, worker, ready }
}
