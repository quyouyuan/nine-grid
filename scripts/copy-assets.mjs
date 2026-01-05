import { rmSync, mkdirSync, readdirSync, statSync, copyFileSync } from 'fs'
import { join } from 'path'

const srcDir = join(process.cwd(), 'dist')
const dstDir = join(process.cwd(), 'android', 'app', 'src', 'main', 'assets')

function copyDir(src, dst) {
  mkdirSync(dst, { recursive: true })
  for (const name of readdirSync(src)) {
    const s = join(src, name)
    const d = join(dst, name)
    const st = statSync(s)
    if (st.isDirectory()) copyDir(s, d)
    else copyFileSync(s, d)
  }
}

rmSync(dstDir, { recursive: true, force: true })
mkdirSync(dstDir, { recursive: true })
copyDir(srcDir, dstDir)
console.log('Copied dist ->', dstDir)

