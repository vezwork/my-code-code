// like string split for arrays, with predicate
const arraySplit = (ar, pred) => {
 const res = [[]]
 for (const a of ar) {
  if (pred(a)) res.push([])
  else res.at(-1).push(a)
 }
 return res
}
export function renderDText(ctx, xi, yi, s) {
 let y = yi
 return arraySplit(s, item => item === "\n").map(l => {
  const { csinks, h, w } = renderDTextLine(ctx, xi, y, l)
  y += h
  return csinks
 })
}

function renderDTextLine(ctx, xi, yi, s) {
 let x = xi
 const h = Math.max(...s.map(i => i.h))
 const centery = yi + h / 2
 const csinks = [[xi, centery]]
 for (const item of s) {
  const ih = item.h
  const pos = [x, centery - ih / 2]
  item.draw(ctx, pos)
  x += item.w

  csinks.push(pos)
 }

 return {
  csinks,
  h,
  w: x,
 }
}
