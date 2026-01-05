import { useCallback, useMemo, useState } from 'react'
import './App.css'
import GridOverlay from './components/GridOverlay/GridOverlay.jsx'

function App() {
  const [images, setImages] = useState([]) // { url, name, size, ts }
  const [selectMode, setSelectMode] = useState(false)
  const [showGrid, setShowGrid] = useState(true)
  const [selected, setSelected] = useState(() => new Set())

  const readFiles = useCallback(async (fileList) => {
    const files = Array.from(fileList || [])
    const readers = files.map(
      (file) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve({ url: reader.result, name: file.name, size: file.size, ts: file.lastModified || Date.now() })
          reader.onerror = reject
          reader.readAsDataURL(file)
        })
    )
    const results = await Promise.all(readers)
    setImages((prev) => {
      const next = [...prev, ...results]
      next.sort((a, b) => b.ts - a.ts) // 新的在前，模拟相册时间倒序
      return next
    })
  }, [])

  const onInputChange = useCallback(async (e) => {
    await readFiles(e.target.files)
    e.target.value = ''
  }, [readFiles])

  const onDrop = useCallback(
    async (e) => {
      e.preventDefault()
      e.stopPropagation()
      const dt = e.dataTransfer
      if (dt?.files?.length) {
        await readFiles(dt.files)
      }
    },
    [readFiles]
  )

  const onDragOver = useCallback((e) => {
    e.preventDefault()
  }, [])

  const clearAll = useCallback(() => {
    setImages([])
    setSelected(new Set())
  }, [])

  const toggleSelectMode = useCallback(() => {
    setSelectMode((v) => !v)
    setSelected(new Set())
  }, [])

  const handleCellClick = useCallback(
    (idx) => {
      if (!selectMode) return
      setSelected((prev) => {
        const next = new Set(prev)
        if (next.has(idx)) next.delete(idx)
        else next.add(idx)
        return next
      })
    },
    [selectMode]
  )

  const deleteSelected = useCallback(() => {
    if (selected.size === 0) return
    setImages((prev) => prev.filter((_, idx) => !selected.has(idx)))
    setSelected(new Set())
  }, [selected])

  const selectedCount = useMemo(() => selected.size, [selected])

  return (
    <div className="container">
      <div className="topbar">
        <h1>相机胶卷</h1>
        <div className="actions">
          <label className="btn">
            导入
            <input type="file" accept="image/*" multiple onChange={onInputChange} />
          </label>
          <button className="btn secondary" onClick={() => setShowGrid(v => !v)}>
            {showGrid ? '隐藏网格' : '显示网格'}
          </button>
          <button className="btn secondary" onClick={toggleSelectMode} disabled={!images.length}>
            {selectMode ? '退出选择' : '选择'}
          </button>
          <button className="btn danger" onClick={deleteSelected} disabled={!selectMode || selectedCount === 0}>
            删除所选{selectedCount ? `(${selectedCount})` : ''}
          </button>
          <button className="btn secondary" onClick={clearAll} disabled={!images.length}>
            清空全部
          </button>
        </div>
      </div>

      <div className="dropzone" onDrop={onDrop} onDragOver={onDragOver}>
        将图片拖拽到此处，或使用上方“导入”按钮选择文件
      </div>

      <div className="grid camera">
        {images.map((img, idx) => (
          <div
            key={`${img.url}-${idx}`}
            className={`cell ${selectMode ? 'selectable' : ''} ${selected.has(idx) ? 'selected' : ''}`}
            onClick={() => handleCellClick(idx)}
            title={img.name}
            >
            <img src={img.url} alt={img.name} />
            {showGrid && <GridOverlay />}
            {selectMode && <span className="check" aria-hidden="true" />}
          </div>
        ))}
      </div>

      <p className="hint">共 {images.length} 张{selectedCount ? `，已选 ${selectedCount} 张` : ''}</p>
    </div>
  )
}

export default App
