const textEditor = await import(
 new URL("./deditor.js", baseURI)
)
const te = textEditor.make("", () => {}, on)

const len = ([a, b]) => Math.sqrt(a ** 2 + b ** 2)
const parel =
 f =>
 ([a, b], [c, d]) =>
  [f(a, c), f(b, d)]
const sub = parel((a, b) => a - b)
const dist = (a, b) => len(sub(a, b))

const clamp = (min, x, max) =>
 Math.min(max, Math.max(min, x))

const Circle = (mid, r) => ({
 mid,
 r,
 inside: p => dist(mid, p) <= r,
 draw: ctx => ctx.arc(...mid, r, 0, Math.PI * 2),
})
const Rect = (x, y, w, h) => ({
 x,
 y,
 w,
 h,
 inside: ([a, b]) =>
  a > x && a < x + w && b > y && b < y + h,
 draw: ctx => ctx.rect(x, y, w, h),
})

const ITEM_W = 60

const picker = (options, mid) => {
 let state = 0

 let drag = null
 let mx = 0
 let ds = null

 return () => {
  ctx.beginPath()
  const cc = Rect(0, mid[1] - 50, w, 100)
  cc.draw(ctx)
  ctx.stroke()

  ctx.fillText(
   options[state],
   mid[0],
   drag ? mid[1] + 20 : mid[1]
  )

  if (drag === null && mouseDown && cc.inside(m)) {
   drag = m
   mx = mid[0] - state * ITEM_W
   ds = state
  }
  if (!mouseDown || !cc.inside(m)) {
   drag = null
  }

  if (drag) {
   const spd = (options.length * ITEM_W) / (w / 2)
   const x = (m[0] - drag[0]) * spd
   for (let i = state; i >= 0; i--) {
    ctx.fillText(options[i], mx + i * ITEM_W + x, mid[1])
   }
   for (let i = state + 1; i < options.length; i++) {
    ctx.fillText(options[i], mx + i * ITEM_W + x, mid[1])
   }
   const i = ds - Math.round(x / ITEM_W)
   state = clamp(0, i, options.length - 1)
  }
 }
}
// TODO: drag in a grid or something
// organized with imperial in a column and
// metric in another
// TODO: actual drawable shapes library with z-index and input delegation

const p1 = picker(
 [
  "lbs",
  "kg",
  "g",
  "oz",
  "l",
  "ml",
  "lbs",
  "kg",
  "g",
  "oz",
  "l",
  "ml",
 ],
 [250, 130]
)
const p2 = picker(["dog", "cat", "rat", "go"], [250, 330])

ctx.font = "23px sans-serif"
anim(t => {
 p1()
 p2()
 ctx.save()
 te.draw(ctx, 250, 80)
 ctx.restore()

 ctx.fillStyle = mouseDown ? `hsl(${t},70%,50%)` : "black"
 dot(t % w, t % h, 10)
})
// hit ⌘s to run!
