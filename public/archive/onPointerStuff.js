// from https://www.redblobgames.com/making-of/draggable/
// modified to use https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events/Pinch_zoom_gestures
// modified to pass diffs
export function onPointerStuff(
 el,
 onMove = ([x, y]) => {},
 onZoom = z => {}
) {
 const evCache = []
 let dragging = null
 function removeEvent(e) {
  // Remove this event from the target's cache
  const index = evCache.findIndex(
   cachedEv => cachedEv.pointerId === e.pointerId
  )
  evCache.splice(index, 1)
 }
 function start(e) {
  if (e.button !== 0) return // left button only
  el.setPointerCapture(e.pointerId)
  //multitouch
  evCache.push(e)
 }

 let prevDiff = -1
 function end(e) {
  dragging = null
  //multitouch
  removeEvent(e)
  // If the number of pointers down is less than two then reset diff tracker
  if (evCache.length < 2) prevDiff = -1
 }
 function move(e) {
  //multitouch
  // Find this event in the cache and update its record with this event
  const index = evCache.findIndex(
   cachedEv => cachedEv.pointerId === e.pointerId
  )
  evCache[index] = e
  // If two pointers are down, check for pinch gestures
  if (evCache.length === 2) {
   // Calculate the distance between the two pointers
   const curDiff = Math.abs(
    evCache[0].clientX - evCache[1].clientX
   )
   if (prevDiff > 0) {
    const diff = curDiff - prevDiff
    onZoom(diff * 10)
   }
   // Cache the distance for the next move event
   prevDiff = curDiff
   return
  }
  if (dragging === null) return
  e.preventDefault()

  onMove([e.movementX, e.movementY])
 }

 el.addEventListener("pointerdown", start)
 el.addEventListener("pointerup", end)
 el.addEventListener("pointercancel", end)
 el.addEventListener("pointermove", move)
 el.addEventListener("touchstart", e => e.preventDefault())
}
