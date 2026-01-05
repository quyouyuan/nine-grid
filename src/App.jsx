import { useCallback, useMemo, useState } from 'react'
import './App.css'
import GridOverlay from './components/GridOverlay/GridOverlay.jsx'
import { splitImageToGrid } from './utils/splitImage.js'
import { makeGridOverlayFromImage, makeImageWithGrid } from './utils/gridOverlay.js'

function App() {
  const [image, setImage] = useState(null)
  const [tiles, setTiles] = useState([])
  const [showGrid, setShowGrid] = useState(true)

  const readFile = useCallback(async (file) => {
    if (!file) return
    const reader = new FileReader()
    const result = await new Promise((resolve, reject) => {
      reader.onload = () => resolve(reader.result)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
    setImage({ url: result, originalUrl: result, name: file.name, size: file.size })
    setTiles([])
  }, [])

  const onInputChange = useCallback(async (e) => {
    const f = e.target.files?.[0]
    await readFile(f)
    e.target.value = ''
  }, [readFile])

  const onDrop = useCallback(
    async (e) => {
      e.preventDefault()
      e.stopPropagation()
      const dt = e.dataTransfer
      if (dt?.files?.length) {
        await readFile(dt.files[0])
      }
    },
    [readFile]
  )

  const onDragOver = useCallback((e) => {
    e.preventDefault()
  }, [])

  const clearAll = useCallback(() => {
    setImage(null)
    setTiles([])
    setShowGrid(true)
  }, [])

  const doSplit = useCallback(async () => {
    if (!image?.url) return
    const parts = await splitImageToGrid(image.url, 3, 3)
    setTiles(parts)
  }, [image])

  const download = useCallback((url, name) => {
    const a = document.createElement('a')
    a.href = url
    a.download = name
    document.body.appendChild(a)
    a.click()
    a.remove()
  }, [])

  const downloadOriginal = useCallback(() => {
    if (!image?.originalUrl) return
    const ext = (image.originalUrl.match(/^data:(image\/\w+);/)?.[1]?.split('/')?.[1]) || 'jpg'
    const base = image?.name?.replace(/\.[^.]+$/, '') || 'image'
    download(image.originalUrl, `${base}.${ext}`)
  }, [image, download])

  const downloadAll = useCallback(() => {
    if (!tiles.length) return
    const base = image?.name?.replace(/\.[^.]+$/, '') || 'image'
    tiles.forEach((t, i) => {
      const r = Math.floor(i / 3) + 1
      const c = (i % 3) + 1
      download(t, `${base}_r${r}_c${c}.jpg`)
    })
  }, [tiles, image, download])

  const downloadGrid = useCallback(async () => {
    if (!image?.url) return
    const base = image?.name?.replace(/\.[^.]+$/, '') || 'image'
    const grid = await makeGridOverlayFromImage(image.url)
    download(grid, `${base}_grid.png`)
  }, [image, download])

  const composeGridOnImage = useCallback(async () => {
    if (!image?.originalUrl) return
    const composedUrl = await makeImageWithGrid(image.originalUrl)
    setImage((prev) => ({ ...prev, url: composedUrl }))
    setShowGrid(false)
  }, [image])

  const downloadComposed = useCallback(() => {
    if (!image?.url) return
    const base = image?.name?.replace(/\.[^.]+$/, '') || 'image'
    download(image.url, `${base}_grid_on_image.png`)
  }, [image, download])

  const hasImage = useMemo(() => !!image, [image])
  const isComposed = useMemo(() => !!image && image.url && image.originalUrl && image.url !== image.originalUrl, [image])

  return (
    <div className="container">
      <div className="topbar">
        <h1>图片分割</h1>
        <div className="actions">
          <label className="btn">
            导入
            <input type="file" accept="image/*" onChange={onInputChange} />
          </label>
          <button className="btn secondary" onClick={() => setShowGrid(v => !v)} disabled={!hasImage}>
            {showGrid ? '隐藏网格' : '显示网格'}
          </button>
          <button className="btn secondary" onClick={doSplit} disabled={!hasImage}>
            分割九宫格
          </button>
          <button className="btn secondary" onClick={downloadOriginal} disabled={!hasImage}>
            下载原图
          </button>
          <button className="btn secondary" onClick={downloadGrid} disabled={!hasImage}>
            下载九宫线
          </button>
          <button className="btn secondary" onClick={composeGridOnImage} disabled={!hasImage}>
            合成到原图
          </button>
          <button className="btn secondary" onClick={downloadComposed} disabled={!isComposed}>
            下载带线原图
          </button>
          <button className="btn secondary" onClick={downloadAll} disabled={!tiles.length}>
            导出全部
          </button>
          <button className="btn danger" onClick={clearAll} disabled={!hasImage && !tiles.length}>
            清空
          </button>
        </div>
      </div>

      <div className="dropzone" onDrop={onDrop} onDragOver={onDragOver}>
        将图片拖拽到此处，或使用上方“导入”按钮选择文件
      </div>

      {image && (
        <div className="grid camera single">
          <div className="cell" title={image.name}>
            <img src={image.url} alt={image.name} />
            {showGrid && <GridOverlay />}
          </div>
        </div>
      )}

      {!!tiles.length && (
        <div className="grid camera">
          {tiles.map((t, i) => (
            <div key={`${i}`} className="cell" onClick={() => {
              const base = image?.name?.replace(/\.[^.]+$/, '') || 'image'
              const r = Math.floor(i / 3) + 1
              const c = (i % 3) + 1
              download(t, `${base}_r${r}_c${c}.jpg`)
            }}>
              <img src={t} alt={`tile-${i+1}`} />
            </div>
          ))}
        </div>
      )}

      

      <p className="hint">{hasImage ? `已导入 1 张` : '未导入图片'}{tiles.length ? `，已生成 ${tiles.length} 张分割图` : ''}{isComposed ? '，已合成带线原图' : ''}</p>
    </div>
  )
}

export default App
