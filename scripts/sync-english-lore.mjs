import fs from 'node:fs/promises'
import ts from 'typescript'
const sourceFiles = ['src/data/hero-lore-questions.ts', 'src/data/hero-lore-candidate-questions.ts']
const collections = []
for (const file of sourceFiles) {
  const source = await fs.readFile(file, 'utf8')
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
  const mod = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)
  collections.push(...(mod.heroLoreQuestions ?? mod.heroLoreCandidateQuestions ?? []))
}
const output = {}
let cursor = 0
const failures = []
async function translateQuestion(question) {
  const fields = [question.prompt, ...question.options, question.explanation, question.imageAlt ?? '']
  const joined = fields.map((value, index) => `${value} ⟦DG${index}⟧`).join('\n')
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=uk&tl=en&dt=t&q=' + encodeURIComponent(joined)
      const response = await fetch(url)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const data = await response.json()
      const translated = data[0].map(segment => segment[0]).join('')
      const parsed = []
      const regex = /([\s\S]*?)\s*⟦DG(\d+)⟧/g
      let match
      while ((match = regex.exec(translated)) !== null) parsed[Number(match[2])] = match[1].trim()
      if (parsed.length !== fields.length || parsed.some(value => typeof value !== 'string')) throw new Error('Translation markers were not preserved')
      output[question.id] = { prompt: parsed[0], options: parsed.slice(1, 5), explanation: parsed[5], imageAlt: parsed[6] }
      return
    } catch (error) {
      if (attempt === 4) failures.push({ id: question.id, error: String(error) })
      else await new Promise(resolve => setTimeout(resolve, attempt * 1200))
    }
  }
}
async function worker() {
  while (cursor < collections.length) {
    const question = collections[cursor++]
    await translateQuestion(question)
    process.stdout.write(`Translated ${cursor}/${collections.length}: ${question.id}\n`)
    await new Promise(resolve => setTimeout(resolve, 120))
  }
}
await Promise.all(Array.from({ length: 4 }, worker))
const result = { schemaVersion: 1, language: 'en', source: 'Google Translate draft; review against Valve official hero biographies', generatedAt: new Date().toISOString(), questionCount: Object.keys(output).length, failures, translations: output }
await fs.writeFile('src/data/hero-lore-questions.en.json', JSON.stringify(result, null, 2) + '\n', 'utf8')
console.log(JSON.stringify({ total: collections.length, translated: result.questionCount, failures }, null, 2))
if (failures.length) process.exitCode = 1
