// returns: least el by f(el), least f(el), index of least el
const least = (ar, f) =>
 ar.reduce(
  ([b, pb, pbi], cs, i) =>
   f(cs) < pb ? [cs, f(cs), i] : [b, pb, pbi],
  [null, Infinity, null]
 )
const sum = ar => ar.reduce((s, cs) => s + cs, 0)

export function make(
 inits = "",
 onsave = () => {},
 on = addEventListener
) {
 const d = []
 const redos = []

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

 let s = inits
 let caret = 0
 let anchor = 0
 const reduce = () => {
  s = inits
  caret = 0
  anchor = 0
  d.map(({ f }) => f())
 }

 const ins = (s, p, put) =>
  s.slice(0, s.length - p) + put + s.slice(s.length - p)
 const del = (s, p, n = 1) =>
  s.slice(0, s.length - p - n) + s.slice(s.length - p)

 const actit = f => {
  const car = caret
  const anc = anchor
  d.push({
   caret,
   anchor,
   f: () => {
    caret = car
    anchor = anc
    f()
   },
  })
  reduce()
 }
 const ains = put =>
  actit(() => {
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
  })
 const adel = () =>
  actit(() => {
   if (caret !== anchor) {
    s = del(
     s,
     Math.min(anchor, caret),
     Math.abs(anchor - caret)
    )
    anchor = caret = Math.min(anchor, caret)
   } else s = del(s, caret)
   anchor = caret
  })

 const lcsinks = () => {
  let csls = [[csinks[0]]]
  for (let i = 1; i <= s.length; i++) {
   if (s[i - 1] === "\n") csls.push([csinks[i]])
   else csls.at(-1).push(csinks[i])
  }
  return csls
 }
 const caretl = () => {
  let myLine = 0
  for (let i = 0; i < s.length - caret; i++)
   if (s[i] === "\n") myLine++
  return myLine
 }
 const closestCaretPosInL = i => {
  const csls = lcsinks()
  const pli = sum(csls.slice(0, i).map(cs => cs.length))

  if (csls[i]) {
   const mySink = csinks[s.length - caret]
   const [_, _0, ii] = least(csls[i], cs =>
    Math.abs(cs[0] - mySink[0])
   )

   return s.length - (pli + ii)
  } else return undefined
 }

 on("keydown", e => {
  if (e.key === "c" && e.metaKey) return
  if (e.key === "x" && e.metaKey) return
  if (e.key === "v" && e.metaKey) return

  if (!(e.metaKey && e.key === "r")) e.preventDefault()
  if (e.metaKey && e.key === "s") {
   onsave(s)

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

  if (e.key === "Enter") ains("\n")
  if (e.key === "Backspace") adel()
  if (e.key.length === 1) ains(e.key)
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

 // TODO: copy paste
 const copy = e => {
  const start = Math.min(
   s.length - caret,
   s.length - anchor
  )
  const end = Math.max(s.length - caret, s.length - anchor)
  e.clipboardData.setData("text/plain", s.slice(start, end))
  e.preventDefault()
 }
 document.addEventListener("copy", copy)
 document.addEventListener("cut", copy)
 document.addEventListener("paste", e => {
  const paste = e.clipboardData.getData("text")
  ains(paste)
 })

 let csinks = []
 function draw(ctx, xi = 0, yi = 0) {
  csinks = renderText(ctx, xi, yi, s)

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
  ctx.fillStyle = "#bae"
  ctx.fillRect(...csinks[s.length - caret], 2, h)
  ctx.fillRect(...csinks[s.length - anchor], 2, h)
  ctx.restore()
 }
 return { draw }
}

const w = 10
const h = 20
function renderText(ctx, xi, yi, s) {
 ctx.font = "20px 'fira code'"
 ctx.textBaseline = "top"

 let x = xi
 let y = yi
 const csinks = []
 for (let i = 0; i < s.length; i++) {
  const c = s[i]
  csinks.push([x, y])
  if (c === "\n") {
   y += h
   x = xi
  } else {
   ctx.fillText(c, x, y)
   x += w //ctx.measureText(c).width;
  }
 }
 csinks.push([x, y])

 return csinks
}
