export type Grid = number[][]
export type Direction = 'left' | 'right' | 'up' | 'down'
export type Pos = [number, number]

export function createEmptyGrid(size: number): Grid {
  return Array.from({ length: size }, () => Array(size).fill(0))
}

function randomEmptyCell(grid: Grid): Pos | null {
  const empties: Array<Pos> = []
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid.length; c++) {
      if (grid[r][c] === 0) empties.push([r, c])
    }
  }
  if (empties.length === 0) return null
  return empties[Math.floor(Math.random() * empties.length)]
}

export function spawnRandomTile(grid: Grid): { grid: Grid, spawn: Pos | null } {
  const cell = randomEmptyCell(grid)
  if (!cell) return { grid, spawn: null }
  const [r, c] = cell
  const value = Math.random() < 0.9 ? 2 : 4
  const next = grid.map(row => row.slice())
  next[r][c] = value
  return { grid: next, spawn: cell }
}

function compress(line: number[]): number[] {
  const nonZero = line.filter(x => x !== 0)
  const zeros = Array(line.length - nonZero.length).fill(0)
  return [...nonZero, ...zeros]
}

function merge(line: number[]): { line: number[], scoreDelta: number, mergedIndices: number[] } {
  const arr = line.slice()
  let scoreDelta = 0
  const mergedAt: number[] = []
  for (let i = 0; i < arr.length - 1; i++) {
    if (arr[i] !== 0 && arr[i] === arr[i + 1]) {
      arr[i] *= 2
      scoreDelta += arr[i]
      arr[i + 1] = 0
      mergedAt.push(i)
      i++
    }
  }
  return { line: arr, scoreDelta, mergedIndices: mergedAt }
}

function processLineLeft(line: number[]): { line: number[], scoreDelta: number, mergedAt: number[] } {
  const compressed = compress(line)
  const { line: merged, scoreDelta, mergedIndices } = merge(compressed)
  const finalLine = compress(merged)
  return { line: finalLine, scoreDelta, mergedAt: mergedIndices }
}

export function move(grid: Grid, dir: Direction): {
  grid: Grid, scoreDelta: number, changed: boolean, mergedCells: Set<string>
} {
  const size = grid.length
  let totalScore = 0
  let next = createEmptyGrid(size)
  const mergedSet = new Set<string>()

  const applyRow = (r: number, row: number[], reverse: boolean) => {
    const eff = reverse ? row.slice().reverse() : row
    const { line, scoreDelta, mergedAt } = processLineLeft(eff)
    totalScore += scoreDelta
    const finalRow = reverse ? line.slice().reverse() : line
    next[r] = finalRow
    mergedAt.forEach(idx => {
      const col = reverse ? (size - 1 - idx) : idx
      mergedSet.add(`${r}-${col}`)
    })
  }

  const applyCol = (c: number, col: number[], reverse: boolean) => {
    const eff = reverse ? col.slice().reverse() : col
    const { line, scoreDelta, mergedAt } = processLineLeft(eff)
    totalScore += scoreDelta
    const finalCol = reverse ? line.slice().reverse() : line
    for (let r = 0; r < size; r++) next[r][c] = finalCol[r]
    mergedAt.forEach(idx => {
      const row = reverse ? (size - 1 - idx) : idx
      mergedSet.add(`${row}-${c}`)
    })
  }

  if (dir === 'left') {
    for (let r = 0; r < size; r++) applyRow(r, grid[r], FalseLike(false) ? true : false)
  } else if (dir === 'right') {
    for (let r = 0; r < size; r++) applyRow(r, grid[r], true)
  } else if (dir === 'up') {
    for (let c = 0; c < size; c++) applyCol(c, grid.map(row => row[c]), false)
  } else {
    for (let c = 0; c < size; c++) applyCol(c, grid.map(row => row[c]), true)
  }

  const changed = JSON.stringify(next) !== JSON.stringify(grid)
  return { grid: next, scoreDelta: totalScore, changed, mergedCells: mergedSet }
}

export function hasMoves(grid: Grid): boolean {
  const size = grid.length
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (grid[r][c] === 0) return true
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const v = grid[r][c]
      if (r + 1 < size && grid[r + 1][c] === v) return true
      if (c + 1 < size && grid[r][c + 1] === v) return true
    }
  }
  return false
}

export function has2048(grid: Grid): boolean {
  for (const row of grid) for (const v of row) if (v >= 2048) return true
  return false
}

function FalseLike(x: boolean){ return x }
