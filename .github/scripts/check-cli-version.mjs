import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

const [expected, executable, ...args] = process.argv.slice(2)
assert.ok(expected && executable, 'Expected a version and a CLI command')

function run(...flags) {
  return execFileSync(executable, [...args, ...flags], { encoding: 'utf8', timeout: 15000 }).trim()
}

assert.equal(run('--version'), `portbuddy ${expected}`)
assert.equal(run('-V'), `portbuddy ${expected}`)
const event = JSON.parse(run('--version', '--json'))
assert.equal(event.event, 'version')
assert.equal(event.version, expected)
