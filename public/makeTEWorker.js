import {
 makeWorker,
 setFocusedWorker,
} from "./makeWorker.js"
const dpr = window.devicePixelRatio
const textEditorContents = `anim(
 t=>{
  ctx.fillStyle=mouseDown?
   \\\`hsl(\\\${t},70%,50%)\\\`:'black'
  dot(
   t%w,t%h,10
  )
 }
)
// hit ⌘s to run!`

export const makeTEWorker = (actions, bounds) => {
 const worker = makeWorker(
  `
const img = async (url) => {
    const response = await fetch(url);
    const blob = await response.blob();
    const res = await createImageBitmap(blob);
    return res
}

let im
addEventListener('message', async ({ data }) => {
 if (data.name === "url") {
   im = await img(data.url)
 }
 if (data.name === "offscreen-transfer") {
 const url = new URL( "./editor.js", data.baseURI)
    const textEditor = await import(url)
  const c = data.canvas
  const ctx = c.getContext('2d')
  ctx.scale(${dpr}, ${dpr})

  const onsave = str=>postMessage({
    name: 'worker-editor-on-save',
    str
  })
  const t = textEditor.make(\`${textEditorContents}\`,onsave,on)

  let scroll = -10
  on('wheel',e=>{scroll = Math.max(-10, scroll + e.deltaY)})

  requestAnimationFrame(draw)
  function draw() {
   requestAnimationFrame(draw)

   ctx.clearRect(0,0,c.width,c.height)
   
   t.draw(ctx, 0, -scroll)
   if (im) {
    ctx.drawImage(im,0,0, 100, 100)
   }
  }
 }
})
`,
  bounds,
  actions
 )
 setFocusedWorker(worker)
 const canvas = document.createElement("canvas")
 canvas.width = 1000
 canvas.height = 1000
 const offscreen = canvas.transferControlToOffscreen()
 worker.postMessage(
  {
   name: "offscreen-transfer",
   baseURI: document.baseURI,
   canvas: offscreen,
  },
  [offscreen]
 )
 worker.onerror = console.error
 return { worker, canvas }
}
