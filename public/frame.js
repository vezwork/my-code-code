const isPointIn = ([px, py], [x, y, w, h]) =>
 px > x && px < x + w && py > y && py < y + h

// todo:
// - get height and width from drawContents to constrain scrolling

export function make(x, y, drawContents) {
 const bounds = [x, y, 620, 620]

 let m = [0, 0]

 let scroll = -10
 document.body.addEventListener("wheel", e => {
  if (isPointIn(m, bounds))
   scroll = Math.max(-10, scroll + e.deltaY)
 })

 const el = document.body
 let drag = false
 el.addEventListener("pointerdown", e => {
  if (e.button !== 0) return // left button only
  el.setPointerCapture(e.pointerId)
  const m = [e.clientX, e.clientY]
  if (
   isPointIn(m, [bounds[0], bounds[1] - 13, bounds[2], 13])
  )
   drag = true
 })
 el.addEventListener("pointerup", e => {
  drag = false
 })
 el.addEventListener("pointercancel", e => {
  drag = false
 })
 el.addEventListener("pointermove", e => {
  m = [e.clientX, e.clientY]
  if (!drag) return
  bounds[0] = bounds[0] + e.movementX
  bounds[1] = bounds[1] + e.movementY
 })

 const draw = ctx => {
  ctx.beginPath()
  ctx.rect(...bounds)
  ctx.stroke()
  ctx.fillRect(bounds[0], bounds[1] - 13, bounds[2], 13)

  ctx.save()
  ctx.save()
  ctx.beginPath()
  ctx.rect(...bounds)
  ctx.stroke()
  ctx.clip()

  ctx.clearRect(...bounds)

  drawContents(ctx, bounds[0], bounds[1] - scroll)
  ctx.restore()
 }

 return { draw, bounds }
}
