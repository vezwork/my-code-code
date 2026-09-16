// basic side-by-side editor/evaluation canvas
import { deleteWorker } from "./makeWorker.js"
import { runSandboxed } from "./runSandboxed.js"
import { makeTEWorker } from "./makeTEWorker.js"

const c = document.getElementById("c")
const ctx = c.getContext("2d")

let sandboxed = null
const { worker, canvas } = makeTEWorker(
 {
  "worker-editor-copy": data =>
   navigator.clipboard.writeText(data.str),
  "worker-editor-on-save": async data => {
   const newSandboxed = runSandboxed(
    data.str,
    document.baseURI,
    { x: 500, y: 0, w: 500, h: 500 }
   )
   if (sandboxed !== null) {
    deleteWorker(sandboxed.worker)
   }
   sandboxed = newSandboxed
  },
 },
 { x: 0, y: 0, w: 500, h: 500 }
)

anim()
function anim() {
 requestAnimationFrame(anim)

 ctx.clearRect(0, 0, c.width, c.height)

 ctx.drawImage(canvas, 0, 0)
 ctx.beginPath()
 ctx.rect(0, 0, 500, 500)
 ctx.stroke()

 const got = sandboxed?.get()
 if (got) {
  ctx.drawImage(got, 500, 0)
  ctx.beginPath()
  ctx.rect(500, 0, 500, 500)
  ctx.stroke()
 }
}
