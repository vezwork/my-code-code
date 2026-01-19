// sandbox in a sandbox in a sandbox
import { runSandboxed } from "./runSandboxed.js"

const c = document.getElementById("c")
const ctx = c.getContext("2d")

const { get } = runSandboxed(
 `const {get} = runSandboxed(\`
    const {get} = runSandboxed(\\\`anim(t=>{
    ctx.fillStyle = 'red'
    ctx.fillRect(100+Math.sin(t/100)*100,100+Math.cos(t/100)*100, 10, 10)
   })\\\`,baseURI,{ x: 0, y: 0, w: 500, h: 500 })

   anim(t=>{
   ctx.fillStyle = 'blue'
    ctx.fillRect(100+Math.sin(t/100)*100,100+Math.cos(t/100)*100, 10, 10)

    const g = get()
    if (g) ctx.drawImage(g, 0, 0)
   })
\`,baseURI,{ x: 0, y: 0, w: 500, h: 500 })

anim(t=>{
ctx.fillStyle = 'green'
    ctx.fillRect(100+Math.sin(t/100)*100,100+Math.cos(t/100)*100, 10, 10)

const g = get()
if (g) ctx.drawImage(g, 0, 0)
})
`,
 document.baseURI,
 { x: 0, y: 0, w: 500, h: 500 }
)

let t = 0
anim()
function anim() {
 requestAnimationFrame(anim)
 ctx.clearRect(0, 0, c.width, c.height)

 ctx.fillStyle = "yellow"
 ctx.fillRect(
  100 + Math.sin(t / 100) * 100,
  100 + Math.cos(t / 100) * 100,
  10,
  10
 )

 const g = get()
 if (g) ctx.drawImage(g, 0, 0)

 t++
}
