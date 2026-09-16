import { makeWorker } from "./makeWorker.js"

export function runSandboxed(
 str,
 baseURI,
 bounds = { x: 0, y: 0, w: 500, h: 500 },
 on,
 actions
) {
 const worker = makeWorker(
  `async function main() {
const baseURI = '${baseURI}'
const {runSandboxed} = await import(new URL( "./runSandboxed.js", baseURI))
const c = new OffscreenCanvas(500,500)
const ctx = c.getContext('2d')
const w = c.width
const h = c.height
const center = [w/2,h/2]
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
  setTimeout(loop,7)
  ctx.clearRect(0,0,c.width,c.height)
  f(t)
  t++
  const bitmap = c.transferToImageBitmap();
  postMessage({ name: 'bitmap',bitmap: bitmap }, [bitmap]);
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
const bitmap = c.transferToImageBitmap();
postMessage({ name:'bitmap', bitmap: bitmap }, [bitmap]);
}
main()`,
  bounds,
  actions,
  on
 )

 let bmp
 worker.onerror = console.error
 worker.addEventListener("message", e => {
  bmp = e.data.bitmap
 })
 worker.sandboxWorker = true

 return { get: () => bmp, worker }
}
