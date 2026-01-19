import { renderDText } from "./renderDText.js"
import { format } from "./structureParse.js"
import { runSandboxed } from "./runSandboxed.js"

// returns: least el by f(el), least f(el), index of least el
const least = (ar, f) =>
 ar.reduce(
  ([b, pb, pbi], cs, i) =>
   f(cs) < pb ? [cs, f(cs), i] : [b, pb, pbi],
  [null, Infinity, null]
 )
const sum = ar => ar.reduce((s, cs) => s + cs, 0)

let drs = []
const dr = (char, h = 20, family = "'fira code'") => {
 const res = {
  family,
  w: (h * 1) / 2,
  h,
  char,
  draw: (ctx, pos) => {
   ctx.font = `${h}px ${family}`
   ctx.textBaseline = "top"
   ctx.fillText(char, ...pos)
  },
 }
 drs.push(res)
 return res
}

export function make(
 inits = [],
 onsave = () => {},
 on = addEventListener
) {
 const COLOUR = "purple"
 let d = []
 let redos = []

 let s = inits.split("").map(char => dr(char))
 let caret = 0
 let anchor = 0

 const undo = () => {
  const pop = d.pop()
  if (pop === undefined) return
  redos.push(pop)
  reduce()
  caret = pop.caret
  anchor = pop.anchor
 }
 const redo = () => {
  const pop = redos.pop()
  if (pop === undefined) return
  d.push(pop)
  reduce()
 }

 const actions = {
  ins: put => {
   if (caret !== anchor) {
    s = del(
     s,
     Math.min(anchor, caret),
     Math.abs(anchor - caret)
    )
    anchor = caret = Math.min(anchor, caret)
   }
   s = ins(s, caret, put)
   anchor = caret
  },
  del: () => {
   if (caret !== anchor) {
    s = del(
     s,
     Math.min(anchor, caret),
     Math.abs(anchor - caret)
    )
    anchor = caret = Math.min(anchor, caret)
   } else s = del(s, caret)
   anchor = caret
  },
  rewrite: newS => {
   s = newS
   anchor = caret
  },
 }
 const reduce = () => {
  s = inits.split("").map(char => dr(char))
  caret = 0
  anchor = 0
  d.map(({ action, args, caret: c, anchor: a }) => {
   caret = c
   anchor = a
   actions[action](...args)
  })
 }

 const ins = (s, p, put) => [
  ...s.slice(0, s.length - p),
  ...put,
  ...s.slice(s.length - p),
 ]
 const del = (s, p, n = 1) => [
  ...s.slice(0, s.length - p - n),
  ...s.slice(s.length - p),
 ]

 const actit =
  action =>
  (...args) => {
   d.push({ caret, anchor, action, args })
   reduce()
  }
 const ains = actit("ins")
 const adel = actit("del")
 const arewrite = actit("rewrite")

 const caretl = () => {
  let myLine = 0
  for (let i = 0; i < s.length - caret; i++)
   if (s[i].char === "\n") myLine++
  return myLine
 }
 const closestCaretPosInL = i => {
  const pli = sum(lcsinks.slice(0, i).map(cs => cs.length))

  if (lcsinks[i]) {
   const mySink = csinks[s.length - caret]
   const [_, _0, ii] = least(lcsinks[i], cs =>
    Math.abs(cs[0] - mySink[0])
   )

   return s.length - (pli + ii)
  } else return undefined
 }

 on("keydown", e => {
  if (e.key === "c" && e.metaKey) return
  if (e.key === "x" && e.metaKey) return
  if (e.key === "v" && e.metaKey) return

  if (!(e.metaKey && e.key === "r")) e.preventDefault?.()
  else return
  if (e.metaKey && e.key === "s") {
   //arewrite(format(s))
   onsave(s.map(dra => dra.char).join(""))
   return
  }
  if (e.metaKey && e.key === "z") {
   if (e.shiftKey) return redo()
   else return undo()
  }
  if (e.metaKey && e.key === "a") {
   caret = 0
   anchor = s.length
   return
  }

  if (e.metaKey && e.key.startsWith("Arrow")) {
   const ls = s.split("\n")
   const myl = caretl()
   const pli = sum(
    ls.slice(0, myl).map(cs => cs.length + 1)
   )
   if (e.key === "ArrowLeft") caret = s.length - pli
   if (e.key === "ArrowRight")
    caret = s.length - pli - ls[myl].length
   if (e.key === "ArrowUp") caret = s.length
   if (e.key === "ArrowDown") caret = 0
   if (!e.shiftKey) anchor = caret
   return
  }
  if (e.key === "ArrowLeft")
   caret = Math.min(s.length, caret + 1)
  if (e.key === "ArrowRight") caret = Math.max(0, caret - 1)
  if (e.key === "ArrowUp") {
   caret = closestCaretPosInL(caretl() - 1) ?? caret
  }
  if (e.key === "ArrowDown") {
   caret = closestCaretPosInL(caretl() + 1) ?? caret
  }
  if (e.key.startsWith("Arrow")) {
   if (!e.shiftKey) anchor = caret
  }

  if (e.key === "Enter") {
   const s = runSandboxed(
    "ctx.fillRect(0,0,20,20)",
    { x: 0, y: 0, w: 50, h: 50 },
    on
   )

   ains({
    w: 50,
    h: 50,
    char: "a",
    draw: (ctx, pos) => {
     ctx.drawImage(s.canvas, ...pos, 50, 50)
    },
   })
  }
  if (e.key === "Backspace") adel()
  if (e.key.length === 1) ains([dr(e.key)])
 })

 let isMouseDown = false
 let m = [0, 0]
 // todo: fix mouse picking to pick vertically priority
 const pick = m => {
  const [b, pb, i] = least(
   csinks,
   (
    cs //prioritize line, not x
   ) =>
    Math.abs(m[1] - (cs[1] + h / 2)) * 1000 +
    Math.abs(m[0] - cs[0])
  )
  caret = s.length - i
 }
 on("pointermove", e => {
  m = [e.offsetX, e.offsetY]

  if (!isMouseDown) return
  pick(m)
 })

 on("pointerup", e => {
  isMouseDown = false
 })
 on("pointerdown", e => {
  m = [e.offsetX, e.offsetY]
  isMouseDown = true
  pick(m)
  anchor = caret
 })

 const copy = e => {
  const start = Math.min(
   s.length - caret,
   s.length - anchor
  )
  const end = Math.max(s.length - caret, s.length - anchor)
  const copyStr = s.slice(start, end)
  if (e.clipboardData) {
   e.clipboardData.setData("text/plain", copyStr)
   e.preventDefault()
  } else {
   /* in web worker */
   postMessage({ name: "worker-editor-copy", str: copyStr })
  }
 }
 on("copy", copy)
 on("cut", e => {
  copy(e)
  adel()
 })
 on("paste", e => {
  const paste =
   e.clipboardData?.getData("text") ??
   /* in web worker */ e.text
  ains(paste.split("").map(char => dr(char)))
 })

 const w = 10
 const h = 20
 // caret sinks in lines (derived)
 let lcsinks
 let csinks = []
 function draw(ctx, xi = 0, yi = 0) {
  drs = []
  lcsinks = renderDText(ctx, xi, yi, s)
  csinks = lcsinks.flat()

  // render highlight
  let sawC = 0
  for (let i = 0; i < csinks.length; i++) {
   if (i === csinks.length - caret - 1) sawC++
   if (i === csinks.length - anchor - 1) sawC++
   if (sawC === 1) {
    ctx.save()
    ctx.globalCompositeOperation = "xor"
    ctx.fillStyle = "black"
    if (sawC === 1)
     ctx.fillRect(...csinks[i], s[i] === "\n" ? 5 : w, h)
    ctx.restore()
   }
  }

  // render carets
  ctx.save()
  ctx.fillStyle = COLOUR
  ctx.fillRect(...csinks[s.length - caret], 2, h)
  ctx.fillRect(...csinks[s.length - anchor], 2, h)
  ctx.restore()
 }
 const getState = () => ({
  caret,
  anchor,
  inits,
  d: structuredClone(d),
  redos: structuredClone(redos),
 })
 const setState = s => {
  inits = s.inits
  d = s.d
  redos = s.redos
  reduce()
  caret = s.caret
  anchor = s.anchor
 }
 return { draw, getState, setState, COLOUR }
}
