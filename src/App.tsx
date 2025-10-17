import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createEmptyGrid, spawnRandomTile, move, hasMoves, has2048, type Grid, type Direction } from './game'

const sizes = [4, 5, 6]
const BEST_KEY = 'bestScore2048'

function useKeyboard(onDir: (d: Direction) => void) {
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      const map: Record<string, Direction | undefined> = {
        ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
        a: 'left', d: 'right', w: 'up', s: 'down'
      }
      const dir = map[e.key]
      if (dir) {
        e.preventDefault()
        onDir(dir)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onDir])
}

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null)

  const [size, setSize] = useState<number>(4)
  const [grid, setGrid] = useState<Grid>(() => {
    let g = createEmptyGrid(4)
    const a = spawnRandomTile(g)
    const b = spawnRandomTile(a.grid)
    return b.grid
  })
  const [score, setScore] = useState(0)
  const [best, setBest] = useState<number>(() => Number(localStorage.getItem(BEST_KEY) || 0))
  const [won, setWon] = useState(false)
  const [over, setOver] = useState(false)

  // Undo stack
  type Snapshot = { grid: Grid, score: number }
  const history = useRef<Snapshot[]>([])

  // Animation state
  const [spawnCell, setSpawnCell] = useState<string | null>(null)
  const [mergedCells, setMergedCells] = useState<Set<string>>(new Set())

  useEffect(() => {
    containerRef.current?.focus()
  }, [])

  const restart = (newSize = size) => {
    let g = createEmptyGrid(newSize)
    const a = spawnRandomTile(g)
    const b = spawnRandomTile(a.grid)
    setGrid(b.grid)
    setScore(0)
    setWon(false)
    setOver(false)
    setSpawnCell(null)
    setMergedCells(new Set())
    history.current = []
    setTimeout(() => containerRef.current?.focus(), 0)
  }

  const onSizeChange = (n: number, blurEl?: HTMLSelectElement | null) => {
    setSize(n)
    restart(n)
    blurEl?.blur()
  }

  const pushHistory = (snap: Snapshot) => {
    history.current.push(JSON.parse(JSON.stringify(snap)))
    if (history.current.length > 20) history.current.shift()
  }

  const undo = () => {
    const prev = history.current.pop()
    if (!prev) return
    setGrid(prev.grid)
    setScore(prev.score)
    setOver(false)
    setWon(false)
    setSpawnCell(null)
    setMergedCells(new Set())
    setTimeout(() => containerRef.current?.focus(), 0)
  }

  const handleMove = (dir: Direction) => {
    if (over) return
    const calc = move(grid, dir)
    if (!calc.changed) return
    pushHistory({ grid, score })
    const spawned = spawnRandomTile(calc.grid)
    setGrid(spawned.grid)
    setScore(s => {
      const ns = s + calc.scoreDelta
      if (ns > (Number(localStorage.getItem(BEST_KEY)) || 0)) {
        localStorage.setItem(BEST_KEY, String(ns))
      }
      setBest(Number(localStorage.getItem(BEST_KEY)) || ns)
      return ns
    })
    setMergedCells(calc.mergedCells)
    setSpawnCell(spawned.spawn ? `${spawned.spawn[0]}-${spawned.spawn[1]}` : null)
    if (!won && has2048(spawned.grid)) setWon(true)
    if (!hasMoves(spawned.grid)) setOver(true)
  }

  useKeyboard(handleMove)

  // Touch gestures
  const startXY = useRef<{x:number,y:number} | null>(null)
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0]
    startXY.current = { x: t.clientX, y: t.clientY }
  }
  const onTouchMove = (e: React.TouchEvent) => {
    e.preventDefault()
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!startXY.current) return
    const t = e.changedTouches[0]
    const dx = t.clientX - startXY.current.x
    const dy = t.clientY - startXY.current.y
    const absX = Math.abs(dx), absY = Math.abs(dy)
    const TH = 24
    if (Math.max(absX, absY) < TH) return
    if (absX > absY) handleMove(dx > 0 ? 'right' : 'left')
    else handleMove(dy > 0 ? 'down' : 'up')
    startXY.current = null
  }

  const gridStyle = useMemo(() => ({
    gridTemplateColumns: `repeat(${size}, 1fr)`
  }), [size])

  const renderCell = (v: number, key: string) => {
    const classes = ['cell', v === 0 ? 'empty' : '']
    if (key === spawnCell) classes.push('spawn')
    if (mergedCells.has(key)) classes.push('merged')
    const bg = tileColor(v)
    const color = v <= 4 ? '#776e65' : '#f9f6f2'
    return <div key={key} className={classes.join(' ')} style={{ background: v ? bg : undefined, color }}>{v || ''}</div>
  }

  return (
    <div
      ref={containerRef}
      className="container"
      tabIndex={0}
      onKeyDown={() => {}}
    >
      <header>
        <h1>2048</h1>
        <div className="badges">
          <div className="scorebox">
            <div style={{ fontSize: 12, opacity: 0.9 }}>SCORE</div>
            <div style={{ fontSize: 22, fontWeight: 800 }}>{score}</div>
          </div>
          <div className="scorebox" style={{ background: '#ab9d91' }}>
            <div style={{ fontSize: 12, opacity: 0.9 }}>BEST</div>
            <div style={{ fontSize: 22, fontWeight: 800 }}>{best}</div>
          </div>
        </div>
      </header>

      <div className="row">
        <button onClick={() => restart()}>Restart</button>
        <button onClick={undo} title="Undo last move (max 20)">Undo</button>
        <select
          value={size}
          onChange={e => onSizeChange(Number(e.target.value), e.currentTarget)}
          aria-label="Board size"
        >
          {sizes.map(s => <option key={s} value={s}>{s} × {s}</option>)}
        </select>
        <button onClick={() => containerRef.current?.focus()} title="Give keyboard focus to board">Focus Board</button>
        <span className="hint">Use Arrow keys / WASD, or swipe on mobile</span>
      </div>

      <div
        className="board"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className="grid" style={gridStyle}>
          {grid.map((row, r) => row.map((v, c) => renderCell(v, r + '-' + c)))}
        </div>
      </div>

      {won && <p>🎉 You made 2048! Keep going…</p>}
      {over && <p>💀 No moves left. Try Restart or Undo.</p>}
    </div>
  )
}

function tileColor(v: number): string {
  const m: Record<number, string> = {
    0:'#cdc1b4',
    2:'#eee4da',4:'#ede0c8',8:'#f2b179',16:'#f59563',32:'#f67c5f',64:'#f65e3b',
    128:'#edcf72',256:'#edcc61',512:'#edc850',1024:'#edc53f',2048:'#edc22e',
    4096:'#3c3a32',8192:'#2e2b28'
  }
  return m[v] || '#1f1d1b'
}
