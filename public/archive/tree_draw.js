let tree = [[], [[], [], []], [[], [], [], []]]
let sel = tree

const W = 10
const H = 10
const dtree = (n, x, y, sel) => {
 if (n.length === 0) {
  dot(x + W / 2, y)
  return x + W
 }

 let fx = x
 const xws = n.map(cur => {
  const res = dtree(cur, fx, y + H)
  const w = res - fx
  fx = res
  return [res, w]
 })

 const me = [(x + fx) / 2, y]

 if (sel === n) dot(...me, 3)

 xws.forEach(([xx, w]) => line(me, [xx - w / 2, y + H]))

 return fx
}

anim(t => {
 dtree(tree, 100, 10, sel)
 if (k["ArrowLeft"]) dot(10, 10, 10)
})
// hit ⌘s to run!
