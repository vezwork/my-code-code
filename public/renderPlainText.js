export function renderText(ctx, xi, yi, w, h, s) {
 ctx.font = "20px 'fira code'"
 ctx.textBaseline = "top"

 let y = yi
 return s.split("\n").map(l => {
  const res = renderTextLine(ctx, xi, y, w, h, l)
  y += h
  return res
 })
}

function renderTextLine(ctx, xi, yi, w, h, s) {
 let x = xi
 const csinks = [[xi, yi]]
 for (const char of s) {
  ctx.fillText(char, x, yi)
  x += w //ctx.measureText(c).width;

  csinks.push([x, yi])
 }

 return csinks
}
