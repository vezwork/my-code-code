// text editor in a sandbox and putting executables in mini inlines
import { runSandboxed } from "./runSandboxed.js"

const c = document.getElementById("c")
const ctx = c.getContext("2d")

const { get } = runSandboxed(
 `const textEditor = await import(new URL( "./deditor.js", baseURI))

 let t

 const onsave = str=>{
    // sandboxed?.worker.terminate()
    const dw = {
      w: 50,
      h: 50,
      char: "",
      draw: (ctx, pos) => {
          const g= sandboxed.get()
          if (g) ctx.drawImage(g,...pos,50,50)
      },
    }
    const sandboxed = runSandboxed(str, baseURI,()=>dw,on)
    
    t.ins([dw])
}
  t = textEditor.make('anim(t=>mouseDown||dot(m[0]*10,m[1]*10,100))',onsave,on)

let scroll = -10
on('wheel',e=>{scroll = Math.max(-10, scroll + e.deltaY)})

anim(()=>t.draw(ctx, 0, -scroll))
`,
 document.baseURI,
 { x: 0, y: 0, w: 500, h: 500 },
 undefined,
 {
  "worker-editor-copy": data =>
   navigator.clipboard.writeText(data.str),
  "worker-editor-on-save": console.log,
 }
)

// TODO: make inline executable bounds match actual bounds
//  and block input when clicking in it
//  - the nesting of execution contexts is hella confusing here,
//    but currently the texteditor and a sanboxed worker live in a worker.
//    This means that inside the worker, the texteditor does not have
//    input management applied to it.
//  - going to require a z-index sort of thing since the
//    text editor and inline executable are overlapping

let t = 0
anim()
function anim() {
 requestAnimationFrame(anim)
 ctx.clearRect(0, 0, c.width, c.height)

 const g = get()
 if (g) ctx.drawImage(g, 0, 0)

 t++
}
