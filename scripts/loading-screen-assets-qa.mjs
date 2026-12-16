import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import heroes from '../src/data/heroes.json' with { type: 'json' }
import pool from '../src/data/loading-screen-pool.json' with { type: 'json' }

function webpSize(bytes) {
  if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP') return null
  let offset = 12
  while (offset + 8 <= bytes.length) {
    const chunk = bytes.toString('ascii', offset, offset + 4)
    const length = bytes.readUInt32LE(offset + 4)
    const data = offset + 8
    if (chunk === 'VP8X' && length >= 10) return { width: 1 + bytes.readUIntLE(data + 4, 3), height: 1 + bytes.readUIntLE(data + 7, 3) }
    if (chunk === 'VP8L' && length >= 5 && bytes[data] === 0x2f) {
      const a = bytes[data + 1], b = bytes[data + 2], c = bytes[data + 3], d = bytes[data + 4]
      return { width: 1 + (a | ((b & 0x3f) << 8)), height: 1 + ((b >> 6) | (c << 2) | ((d & 0x0f) << 10)) }
    }
    if (chunk === 'VP8 ' && length >= 10 && bytes[data + 3] === 0x9d && bytes[data + 4] === 1 && bytes[data + 5] === 0x2a) {
      return { width: bytes.readUInt16LE(data + 6) & 0x3fff, height: bytes.readUInt16LE(data + 8) & 0x3fff }
    }
    offset = data + length + (length & 1)
  }
  return null
}

function imageSize(bytes) {
  if (bytes.length >= 24 && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2
    while (offset < bytes.length) {
      if (bytes[offset] !== 0xff) { offset++; continue }
      while (bytes[offset] === 0xff) offset++
      const marker = bytes[offset++]
      if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue
      if (offset + 2 > bytes.length) break
      const length = bytes.readUInt16BE(offset)
      if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) return { height: bytes.readUInt16BE(offset + 3), width: bytes.readUInt16BE(offset + 5) }
      offset += length
    }
  }
  return webpSize(bytes)
}

const heroById = new Map(heroes.map(hero => [hero.id, hero]))
const heroIds = new Set()
const folders = new Set()
const errors = []
const faceChecks = new Set()

for (const entry of pool) {
  const hero = heroById.get(entry.heroId)
  if (!hero || hero.name !== entry.heroName || hero.slug !== entry.slug) errors.push('Hero metadata mismatch: ' + entry.folder)
  heroIds.add(entry.heroId)
  if (folders.has(entry.folder)) errors.push('Duplicate folder: ' + entry.folder)
  folders.add(entry.folder)
  if (!(entry.safeCropScale > 0 && entry.safeCropScale <= 1)) errors.push('Invalid safeCropScale: ' + entry.folder)
  if (!Array.isArray(entry.cropBox) || entry.cropBox.length !== 4 || entry.cropBox.some(value => !Number.isFinite(value) || value < 0)) errors.push('Invalid cropBox: ' + entry.folder)

  const cropPath = resolve('public', entry.image.replace(/^\//, ''))
  const fullPath = resolve('public', entry.fullImage.replace(/^\//, ''))
  if (!existsSync(cropPath)) errors.push('Missing crop: ' + entry.image)
  else {
    const crop = imageSize(readFileSync(cropPath))
    if (!crop || crop.width < 1 || crop.height < 1) errors.push('Invalid crop image: ' + entry.image)
  }
  if (!existsSync(fullPath)) errors.push('Missing full image: ' + entry.fullImage)
  else {
    const full = imageSize(readFileSync(fullPath))
    if (!full || full.width < 1 || full.height < 1) errors.push('Invalid full image: ' + entry.fullImage)
    else if (entry.cropBox && (entry.cropBox[0] + entry.cropBox[2] > full.width || entry.cropBox[1] + entry.cropBox[3] > full.height)) errors.push('Crop box outside source image: ' + entry.folder)
  }
  faceChecks.add(entry.faceCheck)
}

const report = {
  heroes: heroes.length,
  loadingScreenEntries: pool.length,
  heroesCovered: heroIds.size,
  heroesWithoutLoadingScreens: heroes.filter(hero => !heroIds.has(hero.id)).map(hero => hero.name),
  uniqueFolders: folders.size,
  faceCheckMethods: [...faceChecks],
  assetErrors: errors.length,
}
console.log(JSON.stringify(report, null, 2))
if (errors.length || pool.length !== 680 || folders.size !== pool.length) {
  console.error(errors.slice(0, 30).join('\n'))
  process.exitCode = 1
}
