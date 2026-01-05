export async function splitImageToGrid(url, rows = 3, cols = 3, type = 'image/jpeg', quality = 0.92) {
  const img = await loadImage(url)
  const cw = Math.floor(img.width / cols)
  const ch = Math.floor(img.height / rows)
  const tiles = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const sx = c * cw
      const sy = r * ch
      const sw = c === cols - 1 ? img.width - cw * (cols - 1) : cw
      const sh = r === rows - 1 ? img.height - ch * (rows - 1) : ch
      const canvas = document.createElement('canvas')
      canvas.width = sw
      canvas.height = sh
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh)
      tiles.push(canvas.toDataURL(type, quality))
    }
  }
  return tiles
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}

