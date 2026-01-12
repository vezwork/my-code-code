// todo: show image/file in canvas
const defaultDoSomething = file => {
 console.log("doSomethingWithFile", file)
 fetch(`./${file.name}`, {
  method: "POST",
  body: file,
 })
}

export function activate(
 doSomethingWithFile = defaultDoSomething
) {
 addEventListener("dragover", e => {
  const fileItems = [...e.dataTransfer.items].filter(
   item => item.kind === "file"
  )
  if (fileItems.length > 0) e.preventDefault()
 })
 // upload dragging anywhere! Change window here to change the drop zone
 addEventListener("drop", e => {
  const files = [...e.dataTransfer.items]
   .map(item => item.getAsFile())
   .filter(file => file !== null)

  if (files.length > 0) {
   e.preventDefault()
   e.dataTransfer.dropEffect = "copy"

   files.map(doSomethingWithFile)
  }
 })
 addEventListener("paste", async e => {
  e.preventDefault()

  // there is more stuff in here:
  // console.log(
  //  e.clipboardData.types.map(t => ({
  //   t,
  //   data: e.clipboardData.getData(t),
  //  }))
  // )

  Array.from(e.clipboardData.files)
   //.filter(file => file.type.startsWith("image/"))
   .map(doSomethingWithFile)
 })
}

// const imgFromBlob = blob =>
//  new Promise(resolve => {
//   const img = new Image()
//   img.onload = () => resolve(img)
//   img.src = URL.createObjectURL(blob)
//  })
