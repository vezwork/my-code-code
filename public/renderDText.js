import { arraySplit } from "./arraySplit.js"

// like string split for arrays, with predicate
export function renderDText(ctx, xi, yi, s) {
 let y = yi
 return arraySplit(s, item => item.char === "\n").map(l => {
  const { csinks, h, w } = renderDTextLine(ctx, xi, y, l)
  y += h
  return csinks
 })
}

function renderDTextLine(ctx, xi, yi, s) {
 if (s.length === 0)
  return { csinks: [[xi, yi]], h: 20, w: 10 }
 let x = xi
 const h = Math.max(...s.map(i => i.h))
 const centery = yi + h / 2
 const csinks = []
 for (const item of s) {
  const ih = item.h
  const y = centery - ih / 2
  const pos = [x, y]
  csinks.push(pos)
  item.draw(ctx, pos)
  // so anyone who has ref to drawable can check its coords
  item.x = x
  item.y = y
  x += item.w
 }
 csinks.push([x, yi])

 return {
  csinks,
  h,
  w: x,
 }
}
