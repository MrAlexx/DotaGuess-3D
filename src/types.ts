export type Hero = {
  id: number
  name: string
  slug: string
  aliases: string[]
  attribute: 'str' | 'agi' | 'int' | 'all'
  attackType: 'Melee' | 'Ranged'
  roles: string[]
  gender: 'Male' | 'Female' | 'Other'
  species: string[]
  positions: string[]
  rangeTypes: ('Melee' | 'Ranged')[]
  complexity: 'Easy' | 'Medium' | 'Hard'
  releaseYear: number
  image: string
  icon: string
}

export type DailyRecord = { guesses: number[]; solved: boolean; completedAt?: string }
