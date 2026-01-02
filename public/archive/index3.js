// self-editing editor.js
// I thought there was a bug where old editors stick around
// and listen to events, but couldn't see what issue it caused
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

let textEditor = await import("./editor.js")

let t
const f = async body => {
 await postText("./editor.js", body)
 const state = t.getState()
 textEditor = await import(
  `./editor.js?cachebust=${Math.random()}`
 )

 t = textEditor.make(body, f)
 t.setState(state)
}

// TODO: disable previous editors
// - ~use sandboxing~ OR
// - disconnect event listeners

t = textEditor.make(await fetchText("./editor.js"), f)

let scroll = -10
document.body.addEventListener("wheel", e => {
 scroll = Math.max(-10, scroll + e.deltaY)
})

anim()
function anim() {
 requestAnimationFrame(anim)

 ctx.clearRect(0, 0, c.width, c.height)

 t.draw(ctx, 20, 20 - scroll)
}
