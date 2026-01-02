//frames
// needs event handling / focus work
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

const isPointIn = ([px, py], [x, y, w, h]) =>
 px > x && px < x + w && py > y && py < y + h

const tt = async (filePath, on) =>
 textEditor.make(
  await (await fetch(filePath)).text(),
  s => fetch(filePath, { method: "POST", body: s }),
  on
 )

const things = []

let focus = null
window.addEventListener("pointerdown", e => {
 const m = [e.offsetX, e.offsetY]
 console.log("a")
 for (const thing of things.sort((t1, t2) => t2.z - t1.z)) {
  if (isPointIn(m, thing.bounds)) {
   focus = thing
   thing.z = Math.max(...things.map(t => t.z)) + 1
   return
  }
 }
 focus = null
})

const makeFilter = frame => (type, e) => {
 const m = [e.offsetX, e.offsetY]
 if (type.startsWith("pointer"))
  return focus === frame && isPointIn(m, frame.bounds)
 else if (type === "keydown") return focus === frame
 else return true
}

let filter1 = (type, e) => true
const t1 = await tt("./index.js", (type, listener) =>
 addEventListener(type, e => {
  if (filter1(type, e)) listener(e)
 })
)
const f1 = frame.make(0, 20, (ctx, x, y) =>
 t1.draw(ctx, x + 10, y)
)
f1.z = 0
filter1 = makeFilter(f1)

let filter2 = (type, e) => true
const t2 = await tt("./frame.js", (type, listener) =>
 addEventListener(type, e => {
  if (filter2(type, e)) listener(e)
 })
)
const f2 = frame.make(200, 20, (ctx, x, y) =>
 t2.draw(ctx, x + 10, y)
)
f2.z = 0
filter2 = makeFilter(f2)

things.push(f2)
things.push(f1)

anim()
function anim() {
 requestAnimationFrame(anim)

 ctx.clearRect(0, 0, c.width, c.height)

 for (const thing of things.sort((t1, t2) => t1.z - t2.z))
  thing.draw(ctx)
}
