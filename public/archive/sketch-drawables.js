// want to be able to add and remove drawables
// want to be able to set their z-index
// want them to be able to listen to when they
//  are clicked, focused, keyboarded, scrolled

const drawables = []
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

// todo: make values changeable
const rect = params => add(new Rect(params))
class Rect {
 constructor({ x, y, w, h, z, color }) {
  this.x = x
  this.y = y
  this.w = w
  this.h = h
  this.z = z ?? 0
  this.color = color
  this.iColor = color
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
rect({ x: 10, y: 10, w: 30, h: 30, color: "red", z: 1 })
rect({ x: 50, y: 10, w: 30, h: 30, color: "maroon" })
rect({ x: 10, y: 20, w: 30, h: 30 })

let prevPick
let dragging
anim(t => {
 drawDrawables(ctx)

 const pick = pickDrawables(m)

 if (prevPick) prevPick.color = prevPick.iColor
 prevPick = pick
 if (pick) pick.color = "pink"

 if (mouseDown && pick && !dragging)
  dragging = { pick, dx: pick.x - m[0], dy: pick.y - m[1] }
 if (!mouseDown) dragging = null

 if (dragging) {
  dragging.pick.x = m[0] + dragging.dx
  dragging.pick.y = m[1] + dragging.dy
 }

 dot(...m, 4)
})
