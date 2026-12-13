import { describe, expect, it } from 'vitest'
import heroes from './heroes.json'
import modelIds from './hero-models.json'

const modelMap = modelIds as Record<string, string | null>

describe('3D hero model catalog', () => {
  it('maps every available Dota 2 model to the matching stable hero ID', () => {
    const mapped = heroes.filter((hero) => modelMap[String(hero.id)])
    expect(mapped.length).toBe(127)
    expect(new Set(mapped.map((hero) => modelMap[String(hero.id)])).size).toBe(127)
  })

  it('uses the original game GLB archive for the seven models missing from the old viewer', () => {
    const archiveModels = Object.values(modelMap).filter((value) => value?.startsWith('hf:'))
    expect(archiveModels).toHaveLength(7)
    expect(archiveModels).toEqual(expect.arrayContaining([
      'hf:models/heroes/axe/axe.glb.gz',
      'hf:models/heroes/windrunner/windrunner.glb.gz',
      'hf:models/heroes/tidehunter/tidehunter.glb.gz',
      'hf:models/heroes/life_stealer/life_stealer.glb.gz',
      'hf:models/heroes/legion_commander/legion_commander.glb.gz',
      'hf:models/heroes/oracle/oracle.glb.gz',
      'hf:models/heroes/ringmaster/ringmaster_base.glb.gz',
    ]))
    expect(heroes.filter((hero) => !modelMap[String(hero.id)])).toHaveLength(0)
  })
})
