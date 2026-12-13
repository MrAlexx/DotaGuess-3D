export type Hero = {
  id: number
  name: string
  slug: string
  aliases: string[]
  attribute: 'str' | 'agi' | 'int' | 'all'
  attackType: 'Melee' | 'Ranged'
  attackRange: number
  roles: string[]
  legs: number
  moveSpeed: number
  armor: number
  image: string
  icon: string
}

export type DailyRecord = {
  guesses: number[]
  solved: boolean
  completedAt?: string
}
