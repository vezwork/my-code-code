// editor in web worker
import * as upload from "./upload.js"
import { deleteWorker } from "./makeWorker.js"
import { runSandboxed } from "./runSandboxed.js"
import { makeTEWorker } from "./makeTEWorker.js"
import { format } from "./structureParse.js"

const c = document.getElementById("c")
const ctx = c.getContext("2d")
// make things crispy
const dpr = window.devicePixelRatio
const h = c.height
const w = c.width
c.width = w * dpr
c.height = h * dpr
c.style.width = w + "px"
c.style.height = h + "px"
// ctx.scale(dpr, dpr)

let sandboxed = null
const { worker, canvas } = makeTEWorker(
 {
  "worker-editor-copy": data =>
   navigator.clipboard.writeText(data.str),
  "worker-editor-on-save": async data => {
   const newSandboxed = runSandboxed(data.str, {
    x: 500,
    y: 0,
    w: 500,
    h: 500,
   })
   await newSandboxed.ready
   if (sandboxed !== null) {
    deleteWorker(sandboxed.worker)
   }
   sandboxed = newSandboxed
  },
 },
 { x: 0, y: 0, w: 500, h: 500 }
)
let sandboxed2 = null
const { worker: w2, canvas: c2 } = makeTEWorker(
 {
  "worker-editor-copy": data =>
   navigator.clipboard.writeText(data.str),
  "worker-editor-on-save": async data => {
   const newSandboxed = runSandboxed(data.str, {
    x: 500,
    y: 500,
    w: 500,
    h: 500,
   })
   await newSandboxed.ready
   if (sandboxed2 !== null) {
    deleteWorker(sandboxed2.worker)
   }
   sandboxed2 = newSandboxed
  },
 },
 { x: 0, y: 500, w: 500, h: 500 }
)

anim()
function anim() {
 requestAnimationFrame(anim)

 ctx.clearRect(0, 0, c.width, c.height)

 ctx.drawImage(canvas, 0, 0)
 ctx.beginPath()
 ctx.rect(0, 0, 1000, 1000)
 ctx.stroke()

 ctx.drawImage(c2, 0, 1000)
 ctx.beginPath()
 ctx.rect(0, 1000, 1000, 1000)
 ctx.stroke()

 if (sandboxed !== null) {
  ctx.drawImage(sandboxed.canvas, 1000, 0)
  ctx.beginPath()
  ctx.rect(1000, 0, 1000, 1000)
  ctx.stroke()
 }
 if (sandboxed2 !== null) {
  ctx.drawImage(sandboxed2.canvas, 1000, 1000)
  ctx.beginPath()
  ctx.rect(1000, 1000, 1000, 1000)
  ctx.stroke()
 }
}

const postText = async (filePath, body) =>
 await fetch(filePath, { method: "POST", body })

upload.activate(async file => {
 await postText(file.name, file)
 worker.postMessage({
  name: "url",
  url: "http://localhost:9000/" + file.name,
 })
})
