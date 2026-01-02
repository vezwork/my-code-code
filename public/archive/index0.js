//initial working editor, upload experiment
import * as textEditor from "./editor.js"
import * as up from "./upload.js"
import { onPointerStuff } from "./onPointerStuff.js"

const c = document.getElementById("c")
const ctx = c.getContext("2d")

// todo:
// - scrollable, draggable frame
// - focus
// - api for listing files and directories
// - allow for picking file to edit

let scroll = -10
document.body.addEventListener("wheel", e => {
 scroll = Math.max(-10, scroll + e.deltaY)
})

const imgs = []

const add = ([x, y], [x0, y0]) => [x + x0, y + y0]
let imgPos = [0, 0]
// todo: make window frame and
onPointerStuff(document.body, m => {
 imgPos = add(imgPos, m)
})

const a = textEditor.make(
 await (await fetch("./index.js")).text(),
 s => fetch("./index.js", { method: "POST", body: s })
)
anim()
function anim() {
 requestAnimationFrame(anim)

 ctx.clearRect(0, 0, c.width, c.height)

 for (const img of imgs) ctx.drawImage(img, ...imgPos)

 a.draw(ctx, 10, -scroll)
}

const imgFromBlob = blob =>
 new Promise(resolve => {
  const img = new Image()
  img.onload = () => resolve(img)
  img.src = URL.createObjectURL(blob)
 })
document.addEventListener("paste", async e => {
 e.preventDefault()

 for (const clipboardItem of e.clipboardData.files) {
  if (clipboardItem.type.startsWith("image/")) {
   imgs.push(await imgFromBlob(clipboardItem))
  }
 }
})

// ctx.beginPath();
// ctx.rect(0, 0, 400, 400);
// ctx.stroke();
// ctx.clip();
