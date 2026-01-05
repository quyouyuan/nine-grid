export async function makeGridOverlayFromImage(url, color = null, lineWidth = 2) {
  const img = await loadImage(url)
  const w = img.width
  const h = img.height
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  const lines = {
    y1: Math.round(h / 3),
    y2: Math.round((h * 2) / 3),
    x1: Math.round(w / 3),
    x2: Math.round((w * 2) / 3),
  }
  // 底层加深描边（黑色），确保在白背景查看也清晰
  ctx.strokeStyle = 'rgba(0,0,0,0.85)'
  ctx.lineWidth = Math.max(2, lineWidth + 2)
  drawLines(ctx, w, h, lines)
  // 上层主描边（白色或传入颜色），在深色背景也清晰
  ctx.strokeStyle = color ?? 'rgba(255,255,255,0.95)'
  ctx.lineWidth = Math.max(1, lineWidth)
  drawLines(ctx, w, h, lines)
  return canvas.toDataURL('image/png')
}

export async function makeImageWithGrid(url, color = null, lineWidth = 2, type = 'image/png', quality = 0.92) {
  const img = await loadImage(url)
  const w = img.width
  const h = img.height
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  // 先画原图
  ctx.drawImage(img, 0, 0)
  // 再画双描边九宫线
  const lines = {
    y1: Math.round(h / 3),
    y2: Math.round((h * 2) / 3),
    x1: Math.round(w / 3),
    x2: Math.round((w * 2) / 3),
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.85)'
  ctx.lineWidth = Math.max(2, lineWidth + 2)
  drawLines(ctx, w, h, lines)
  ctx.strokeStyle = color ?? 'rgba(255,255,255,0.95)'
  ctx.lineWidth = Math.max(1, lineWidth)
  drawLines(ctx, w, h, lines)
  return canvas.toDataURL(type, quality)
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}

function drawLines(ctx, w, h, { x1, x2, y1, y2 }) {
  // 使用 0.5 像素偏移，提升在常见缩放下的清晰度
  const half = 0.5
  ctx.beginPath()
  ctx.moveTo(0, y1 + half)
  ctx.lineTo(w, y1 + half)
  ctx.moveTo(0, y2 + half)
  ctx.lineTo(w, y2 + half)
  ctx.moveTo(x1 + half, 0)
  ctx.lineTo(x1 + half, h)
  ctx.moveTo(x2 + half, 0)
  ctx.lineTo(x2 + half, h)
  ctx.stroke()
}
