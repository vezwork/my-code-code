// ref: https://adrianmejia.com/building-a-node-js-static-file-server-files-over-http-using-es6/

const http = require("http")
const url = require("url")
const fs = require("fs")
const path = require("path")
// you can pass the parameter in the command line. e.g. node static_server.js 3000
const port = process.argv[2] || 9000

// maps file extention to MIME types
// full list can be found here: https://www.freeformatter.com/mime-types-list.html
const mimeType = {
 ".ico": "image/x-icon",
 ".html": "text/html",
 ".js": "text/javascript",
 ".json": "application/json",
 ".css": "text/css",
 ".png": "image/png",
 ".jpg": "image/jpeg",
 ".wav": "audio/wav",
 ".mp3": "audio/mpeg",
 ".svg": "image/svg+xml",
 ".pdf": "application/pdf",
 ".zip": "application/zip",
 ".eot": "application/vnd.ms-fontobject",
 ".ttf": "application/x-font-ttf",
}

const dirTree = filename =>
 fs.lstatSync(filename).isDirectory()
  ? {
     type: "folder",
     name: path.basename(filename),
     children: fs
      .readdirSync(filename)
      .map(child => dirTree(filename + "/" + child)),
    }
  : { type: "file", name: path.basename(filename) }

http
 .createServer(function (req, res) {
  console.log(`${req.method} ${req.url}`)

  if (req.url === "/do/get_directory_structure") {
   res.statusCode = 200
   res.end(JSON.stringify(dirTree("./public")))
   return
  }

  // parse URL
  const parsedUrl = url.parse(req.url)

  // extract URL path
  // Avoid https://en.wikipedia.org/wiki/Directory_traversal_attack
  // e.g curl --path-as-is http://localhost:9000/../fileInDanger.txt
  // by limiting the path to current directory only
  const sanitizePath = decodeURIComponent(
   path
    .normalize(parsedUrl.pathname)
    .replace(/^(\.\.[\/\\])+/, "")
  )
  let pathname = path.join(
   __dirname,
   "public",
   sanitizePath
  )

  if (req.method === "POST") {
   let contentLength = parseInt(
    req.headers["content-length"]
   )
   if (isNaN(contentLength) || contentLength <= 0) {
    res.statusCode = 411
    res.end(
     JSON.stringify({
      status: "error",
      description: "No File",
     })
    )
    return
   }

   const filestream = fs.createWriteStream(pathname)

   filestream.on("error", error => {
    console.error(error)
    res.statusCode = 400
    res.write(
     JSON.stringify({ status: "error", description: error })
    )
    res.end()
   })

   // Write data as it comes
   req.pipe(filestream)

   res.statusCode = 200
   res.end("done")
   return
   // previously only worked for strings:

   let rawData = ""
   req.on("data", chunk => (rawData += chunk))
   req.on("end", () => {
    fs.writeFileSync(pathname, rawData)
    console.log("WRITE:", rawData)
   })
   res.statusCode = 200
   return res
  }

  fs.exists(pathname, function (exist) {
   if (!exist) {
    // if the file is not found, return 404
    res.statusCode = 404
    res.end(`File ${pathname} not found!`)
    return
   }

   // if is a directory, then look for index.html
   if (fs.statSync(pathname).isDirectory()) {
    pathname += "/index.html"
   }

   // read file from file system
   fs.readFile(pathname, function (err, data) {
    if (err) {
     res.statusCode = 500
     res.end(`Error getting the file: ${err}.`)
    } else {
     // based on the URL path, extract the file extention. e.g. .js, .doc, ...
     const ext = path.parse(pathname).ext
     // if the file is found, set Content-type and send data
     res.setHeader(
      "Content-type",
      mimeType[ext] || "text/plain"
     )
     res.end(data)
    }
   })
  })
 })
 .listen(parseInt(port))

console.log(`Server listening on port ${port}`)
