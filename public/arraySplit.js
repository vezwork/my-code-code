export const arraySplit = (ar, pred) => {
 const res = [[]]
 for (const a of ar) {
  if (pred(a)) res.push([])
  else res.at(-1).push(a)
 }
 return res
}
