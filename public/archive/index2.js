// evaluating js on save
import * as textEditor from "./editor.js"
import * as frame from "./frame.js"

const c = document.getElementById("c")
const ctx = c.getContext("2d")

// TODO:
// - focus for scroll, picking, typing
//   -[x] relies on drawing order
//   - fix picking for frame tops
// - putting images, audio, etc. inline in text
// - widgets for strictly positive types

// TODO now:
// - sandboxed editing
//  - want to be able to edit the editor and get refresh of the editor im using to edit the editor
//   - needs to preserve caret, anchor, history

const fetchText = async filePath =>
 await (await fetch(filePath)).text()
const postText = async (filePath, body) =>
 await fetch(filePath, { method: "POST", body })

const tt = async (filePath, on) =>
 textEditor.make(
  await fetchText(filePath),
  body => postText(filePath, body),
  on
 )

let onloop
const t = textEditor.make(
 `let t = 0;

()=>{
 t++
 ctx.fillStyle='brown'
 ctx.fillRect(400+Math.sin(t/50)*100,200+Math.cos(t/40)*10,200,200)
}`,
 body => {
  const res = eval(body)
  onloop = res
 }
)

anim()
function anim() {
 requestAnimationFrame(anim)

 ctx.clearRect(0, 0, c.width, c.height)

 t.draw(ctx, 20, 20)
 ctx.save()
 onloop?.()
 ctx.restore()
}
