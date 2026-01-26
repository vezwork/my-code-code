// text editor in a sandbox
import { runSandboxed } from "./runSandboxed.js"

const c = document.getElementById("c")
const ctx = c.getContext("2d")

const { get } = runSandboxed(
 `const textEditor = await import(new URL( "./deditor.js", baseURI))

 let t
 const onsave = str=>{
    // sandboxed?.worker.terminate()
    const sandboxed = runSandboxed(str, baseURI,{})
    t.ins([{
        w: 50,
        h: 50,
        char: "",
        draw: (ctx, pos) => {
           const g= sandboxed.get()
           if (g) ctx.drawImage(g,...pos,50,50)
        },
      }])
}
  t = textEditor.make('anim(t=>dot(...center,t))',onsave,on)

let scroll = -10
on('wheel',e=>{scroll = Math.max(-10, scroll + e.deltaY)})

anim(()=>t.draw(ctx, 0, -scroll))
`,
 document.baseURI,
 { x: 0, y: 0, w: 500, h: 500 }
)

let t = 0
anim()
function anim() {
 requestAnimationFrame(anim)
 ctx.clearRect(0, 0, c.width, c.height)

 const g = get()
 if (g) ctx.drawImage(g, 0, 0)

 t++
}
