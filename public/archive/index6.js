// editor in web worker with input routing and upload img to worker
import * as upload from "./upload.js"
import { deleteWorker } from "./makeWorker.js"
import { runSandboxed } from "./runSandboxed.js"
import { makeTEWorker } from "./makeTEWorker.js"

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
const { worker, canvas } = makeTEWorker({
 "worker-editor-copy": data =>
  navigator.clipboard.writeText(data.str),
 "worker-editor-on-save": async data => {
  const newSandboxed = runSandboxed(data.str)
  await newSandboxed.ready
  if (sandboxed !== null) {
   deleteWorker(sandboxed.worker)
  }
  sandboxed = newSandboxed
 },
})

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

const postText = async (filePath, body) =>
 await fetch(filePath, { method: "POST", body })

upload.activate(async file => {
 await postText(file.name, file)
 worker.postMessage({
  name: "url",
  url: "http://localhost:9000/" + file.name,
 })
})
