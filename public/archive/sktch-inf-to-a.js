ctx.translate(...center)

const a = 70
// function from (-Inf,Inf) -> (-Inf,a), with f(0)=0
// note Jan 24 2026: try f = x => a * (x-1)/x because i.e. f(2) = a/2
//  inverse(f) = x => 1/(1-x)
//  hmmm, the bad thing though, is that f(0) = infinity...
const f = x => a * (1 - Math.exp(-x))
//https://www.wolframalpha.com/input?i=inverse+of+%281-e%5E%7B-x%7D%29*a
const fi = x => -Math.log(-(x - a) / a)

anim(t => {
 clear()
 const r = Math.abs(m[0] - center[0])
 if (fi(r) <= 0.001) return

 ctx.fillStyle = "black"
 for (let i = 0; i < 10; i += fi(r)) dot(f(i), 0)
 for (let i = -fi(r); i >= -10; i -= fi(r)) dot(f(i), 0)
 ctx.strokeStyle = "red"
 line([0, -h / 2], [0, h / 2])
 line([r, -h / 2], [r, h / 2])
})
// wants:
// - autofmt
// - basic syntax highlighting
// - save this to file automatically
// - color picker?
// - shorter actions than `ctx.fillRect`?
// - w and h are wrong
// - mouse offsetting is weird with translate
// - have this text-canvas pair on screen while making another sketch
// - doesn't always put errors in the console?
// - comment selection
// - scroll
