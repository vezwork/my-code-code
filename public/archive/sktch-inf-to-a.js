ctx.translate(...center)

const a = 70
// manually construct g such that
// g(-x) = 1/g(x)
// g(0) = 1

// aside: g is kind of like an exponential, but...
//  g(a)*g(b) != g(a+b), unlike exponentials
const g = x => (x > 0 ? x + 1 : 1 / (1 - x))
const gi = x => (x > 1 ? x - 1 : (x - 1) / x)
// other candidate functions with those properties:
const e = Math.exp
const ei = Math.log
const t = x => 2 ** x
const ti = Math.log2

// ranges from -Infinity to a
const f = x => a * (1 - t(-x))
const fi = x => -ti(1 - x / a)

//const f = x => a*(1-e(-x))
//https://www.wolframalpha.com/input?i=inverse+of+%281-e%5E%7B-x%7D%29*a
//const fi = x => -ei(1-x/a)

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
// TODO:
// - explore if composition of the basic projective transform thing is closed
//   - the version that shrinks towards the point at infinity
//     should not be closed under composition because like, the 1d analogue,
//     e^e^x != e^y for some y.
// - write it up! "an alternative to (inverse) bilinear transform"
//   - focus on composition, domain range, inverse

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
