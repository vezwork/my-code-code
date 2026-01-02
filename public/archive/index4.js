// dragging and dropping into little inline previews
// not yet integrated into editor
import { renderDText } from "./renderDText.js"
import { activate } from "./upload.js"

const c = document.getElementById("c")
const ctx = c.getContext("2d")
const dpr = window.devicePixelRatio
c.style.width = c.width + "px"
c.style.height = c.height + "px"
c.width = c.width * dpr
c.height = c.height * dpr
ctx.scale(dpr, dpr)
ctx.imageSmoothingEnabled = false

await import("./upload.js")
const textEditor = await import("./editor.js")
const t = textEditor.make("hello")
let scroll = -10
document.body.addEventListener("wheel", e => {
 scroll = Math.max(-10, scroll + e.deltaY)
})

const d = (char, h = 20, family = "'fira code'") => {
 ctx.font = `${h}px ${family}`
 ctx.textBaseline = "top"
 return {
  family,
  w: ctx.measureText(char).width,
  h,
  draw: (ctx, pos) => {
   ctx.fillText(char, ...pos)
  },
 }
}

const data = [d("h"), d("w")]

const imgFromDataURL = dataUrl =>
 new Promise(resolve => {
  const img = new Image()
  img.onload = () => resolve(img)
  img.src = dataUrl
 })
const imgFromBlob = blob =>
 imgFromDataURL(URL.createObjectURL(blob))
//`getVideoCover` source: https://stackoverflow.com/a/63474748
//CC BY-SA 4.0
function getVideoCover(file, seekTo = 0.0) {
 return new Promise((resolve, reject) => {
  const videoPlayer = document.createElement("video")
  videoPlayer.setAttribute("src", URL.createObjectURL(file))
  videoPlayer.load()
  videoPlayer.addEventListener("error", ex => {
   reject("error when loading video file", ex)
  })
  videoPlayer.addEventListener("loadedmetadata", () => {
   if (videoPlayer.duration < seekTo) {
    reject("video is too short.")
    return
   }
   videoPlayer.currentTime = seekTo
   videoPlayer.addEventListener("seeked", () => {
    const canvas = document.createElement("canvas")
    canvas.width = videoPlayer.videoWidth
    canvas.height = videoPlayer.videoHeight
    const ctx = canvas.getContext("2d")
    ctx.drawImage(
     videoPlayer,
     0,
     0,
     canvas.width,
     canvas.height
    )
    resolve(canvas)
   })
  })
 })
}
async function drawAudioWaveform(audioBlob) {
 const canvas = document.createElement("canvas")
 canvas.height = 100
 canvas.width = 100
 const ctx = canvas.getContext("2d")
 const audioContext = new AudioContext()

 // 1. Convert Blob to ArrayBuffer
 const arrayBuffer = await new Response(
  audioBlob
 ).arrayBuffer()

 // 2. Decode Audio Data
 const audioBuffer = await audioContext.decodeAudioData(
  arrayBuffer
 )

 // 3. Extract the raw audio data (using the first channel)
 const channelData = audioBuffer.getChannelData(0)

 // 4. Draw the waveform
 drawWaveform(ctx, canvas, channelData)
 return canvas
}

function drawWaveform(ctx, canvas, data) {
 const width = canvas.width
 const height = canvas.height
 const center = height / 2
 const dataLength = data.length

 ctx.clearRect(0, 0, width, height)
 ctx.fillStyle = "#000000" // Set waveform color
 ctx.beginPath()
 ctx.moveTo(0, center)

 // Downsample the data to fit the canvas width
 const samplesPerPixel = Math.floor(dataLength / width)

 for (let i = 0; i < width; i++) {
  let min = 1.0
  let max = -1.0
  // Find min and max values for a chunk of samples for better representation
  for (let j = 0; j < samplesPerPixel; j++) {
   const sampleIndex = i * samplesPerPixel + j
   if (sampleIndex < dataLength) {
    const sample = data[sampleIndex]
    if (sample < min) min = sample
    if (sample > max) max = sample
   }
  }

  // Draw the vertical line for the waveform segment
  ctx.lineTo(i, center + max * center)
  ctx.lineTo(i, center + min * center)
 }

 ctx.lineTo(width, center) // Return to center line
 ctx.stroke() // Use stroke for lines, fill for a solid shape
}
async function txtPreview(blob) {
 const c = document.createElement("canvas")
 c.width = 100
 c.height = 100
 const ctx = c.getContext("2d")
 ctx.textBaseline = "top"
 ctx.font = "10px sans-serif"
 const txt = await blob.text()
 let y = 2
 for (const l of txt.split("\n")) {
  ctx.fillText(l, 2, y)
  y += 10
 }
 return c
}
activate(async file => {
 console.log("file", file)
 const img = file.type.startsWith("text")
  ? await txtPreview(file)
  : file.type.startsWith("audio")
  ? await drawAudioWaveform(file)
  : file.type.startsWith("video")
  ? await getVideoCover(file)
  : await imgFromBlob(file)

 console.log("img", img)

 const ratio = img.width / img.height
 const w = ratio > 1 ? 100 : 100 * ratio
 const h = ratio > 1 ? 100 / ratio : 100
 data.push({
  w: 100,
  h: 100,
  draw: (ctx, pos) => {
   ctx.drawImage(
    img,
    pos[0] + (100 - w) / 2,
    pos[1] + (100 - h) / 2,
    w,
    h
   )
   ctx.beginPath()
   ctx.rect(...pos, 100, 100)
   ctx.stroke()
   ctx.fillRect(pos[0], pos[1] + 100, 40, 7)
  },
 })
})

anim()
function anim() {
 requestAnimationFrame(anim)

 ctx.clearRect(0, 0, c.width, c.height)

 ctx.save()
 t.draw(ctx, 20, 20 - scroll)
 ctx.restore()

 renderDText(ctx, 200, 200, data)
}

// SPECIAL HANDLING FOR PASTING FROM E.G. GOOGLE DOCS
addEventListener("paste", async e => {
 const clipboardItems = await navigator.clipboard.read()
 for (const item of clipboardItems) {
  for (const type of item.types) {
   const blob = await item.getType(type)
   // google docs will copy image by putting base64 encoded as a dataURL in
   // an html string, lets ignore everything except the dataURL:
   if (type === "text/html") {
    const text = await blob.text()
    console.log("text", text)

    // extract image data url:
    const imgDataURL = text
     .split('"')
     .find(s => s.startsWith("data:image"))

    if (imgDataURL === undefined) continue
    const img = await imgFromDataURL(imgDataURL)

    const w = img.width
    const h = img.height
    data.push({
     w,
     h,
     draw: (ctx, pos) => {
      ctx.drawImage(img, ...pos, w, h)
     },
    })
   }
  }
 }
})
