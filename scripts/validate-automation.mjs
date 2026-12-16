import { readFile } from 'node:fs/promises'

const schemaPath = new URL('../docs/automation/task.schema.json', import.meta.url)
const schema = JSON.parse(await readFile(schemaPath, 'utf8'))

const expectedRequired = [
  'schema_version', 'task_id', 'created_at', 'requested_by', 'repository',
  'base_sha', 'scope', 'exclusions', 'context_refs', 'acceptance_criteria',
  'executor_id', 'status', 'dependencies', 'budget', 'approval_gate',
  'changed_files', 'resulting_sha', 'test_evidence', 'review_result',
  'blockers', 'handoff',
]
const errors = []
const check = (condition, message) => { if (!condition) errors.push(message) }

check(schema.$schema === 'https://json-schema.org/draft/2020-12/schema', 'Schema draft must be 2020-12')
check(schema.title === 'DotaGuess Automation Task', 'Unexpected schema title')
check(schema.type === 'object', 'Task schema must describe an object')
check(schema.additionalProperties === false, 'Unknown task fields must be rejected')
check(JSON.stringify(schema.required) === JSON.stringify(expectedRequired), 'Required task fields differ from the automation contract')
check(schema.properties?.schema_version?.const === '1.0.0', 'Unsupported schema version')
check(schema.properties?.repository?.const === 'MrAlexx/DotaGuess-3D', 'Repository guard is missing')
check(schema.properties?.base_sha?.pattern === '^[0-9a-f]{40}$', 'Base SHA must be a full 40-character commit')
check(schema.properties?.resulting_sha?.pattern === '^[0-9a-f]{40}$', 'Result SHA must be a full 40-character commit')
check(schema.properties?.budget?.properties?.paid_services_allowed?.const === false, 'Paid services must remain disabled')
check(schema.properties?.budget?.properties?.local_llm_allowed?.const === false, 'Local LLMs must remain disabled')
check(schema.properties?.budget?.additionalProperties === false, 'Budget must reject undeclared fields')
check(schema.properties?.status?.enum?.includes('blocked'), 'Blocked task state is required')
check(schema.properties?.status?.enum?.includes('review'), 'Review task state is required')
check(schema.properties?.approval_gate?.enum?.includes('user_before_publish'), 'Publish approval gate is required')
check(schema.properties?.review_result?.enum?.includes('not_available'), 'Unavailable independent review must be representable')

if (errors.length) {
  console.error('AUTOMATION CONTRACT FAIL')
  for (const error of errors) console.error('- ' + error)
  process.exit(1)
}

console.log('AUTOMATION CONTRACT PASS')
console.log(JSON.stringify({
  schemaVersion: schema.properties.schema_version.const,
  requiredFields: schema.required.length,
  statuses: schema.properties.status.enum,
  paidServicesAllowed: schema.properties.budget.properties.paid_services_allowed.const,
  localLlmAllowed: schema.properties.budget.properties.local_llm_allowed.const,
}, null, 2))
