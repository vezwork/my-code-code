// todo: show image/file in canvas
// todo: upload in public folder

window.addEventListener("dragover", (e) => {
  const fileItems = [...e.dataTransfer.items].filter(
    (item) => item.kind === "file"
  );
  if (fileItems.length > 0) e.preventDefault();
});
// upload dragging anywhere! Change window here to change the drop zone
window.addEventListener("drop", (e) => {
  const files = [...e.dataTransfer.items]
    .map((item) => item.getAsFile())
    .filter((file) => file !== null);
  if (files.length > 0) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    files.map((file) =>
      fetch(`/${file.name}`, {
        method: "POST",
        body: file,
      })
    );
  }
});
