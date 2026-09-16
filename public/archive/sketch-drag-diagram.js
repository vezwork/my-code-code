// based on sketch-drawables.
// this implements basic "draggable diagrams" functionality.
// where nexts() gives a complete scene description of adjacent
// render states.
// My intention was to use this to implement "tower of hanoi"
// with multi-hop drop (moving betwen muktiple adjacent neighbors
// with a single drag).

let drawables = []
const add = drawable => (drawables.push(drawable), drawable)
const remove = drawable => {
 const i = drawables.findIndex(d => d === drawable)
 if (i !== -1) drawables.splice(i, 1)
}
const drawDrawables = ctx => {
 drawables.sort((a, b) => a.z - b.z)
 drawables.forEach(d => d.draw?.(ctx))
}
//assumes drawables have been drawn and are sorted
//assumes a shared coordinate system
const pickDrawables = p => {
 const rev = drawables.toReversed()
 const i = rev.findIndex(d => d.contains(p))
 return rev[i]
}

const rect = params => add(new Rect(params))
const arect = params => new Rect(params)
class Rect {
 constructor({ x, y, w, h, z, color, id }) {
  this.x = x
  this.y = y
  this.w = w
  this.h = h
  this.z = z ?? 0
  this.color = color
  this.iColor = color
  this.id = id
 }
 draw(ctx) {
  ctx.save()
  ctx.fillStyle = this.color
  ctx.fillRect(this.x, this.y, this.w, this.h)
  ctx.restore()
 }
 contains([a, b]) {
  return (
   a > this.x &&
   a < this.x + this.w &&
   b > this.y &&
   b < this.y + this.h
  )
 }
}
rect({
 x: 10,
 y: 10,
 w: 30,
 h: 30,
 color: "red",
 z: 1,
 id: "ar",
})
rect({
 x: 50,
 y: 10,
 w: 30,
 h: 30,
 color: "maroon",
 id: "br",
})
rect({ x: 10, y: 20, w: 30, h: 30, id: "cr" })

const nexts = [
 [
  arect({
   x: 10,
   y: 10,
   w: 30,
   h: 30,
   color: "red",
   z: 1,
   id: "ar",
  }),
  arect({
   x: 10,
   y: 50,
   w: 30,
   h: 50,
   color: "blue",
   id: "br",
  }),
  arect({
   x: 40,
   y: 10,
   w: 30,
   h: 30,
   id: "cr",
  }),
 ],
 structuredClone(drawables),
]
const next = () => nexts
const dsById = ds => {
 const res = {}
 ds.forEach(d => (res[d.id] = d))
 return res
}
const dist = ({ x, y }, { x: x1, y: y1 }) =>
 Math.sqrt((x - x1) ** 2 + (y - y1) ** 2)

let dragging
let targetDrawables = drawables
anim(t => {
 if (!drawables) return
 drawDrawables(ctx)

 const byId = dsById(drawables)
 const tbyId = dsById(targetDrawables)
 for (const [key, d] of Object.entries(byId)) {
  const t = tbyId[key]
  d.x += (t.x - d.x) / 15
  d.y += (t.y - d.y) / 15
  d.w += (t.w - d.w) / 15
  d.h += (t.h - d.h) / 15
  d.color = t.color
  d.iColor = t.iColor
 }

 const pick = pickDrawables(m)

 if (mouseDown && pick && !dragging)
  dragging = { pick, dx: pick.x - m[0], dy: pick.y - m[1] }
 if (!mouseDown) {
  if (dragging) dragging.color = dragging.iColor
  dragging = null
 }

 if (dragging) {
  dragging.pick.color = "pink"

  const newPos = {
   x: m[0] + dragging.dx,
   y: m[1] + dragging.dy,
  }
  dot(newPos.x, newPos.y, 4)
  const nexts = next()
  const go = nexts.map(ds => {
   const newD = dsById(ds)[dragging.pick.id]
   return { ds, dist: dist(newD, newPos) }
  })
  const res = go.sort((a, b) => a.dist - b.dist)[0]
  targetDrawables = structuredClone(res.ds)
 }
})
