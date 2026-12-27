// Write only a complete build. Never sweep an unknown directory into an archive.
import {lstat, mkdir, readdir, readFile, unlink, writeFile} from 'node:fs/promises'
import {join, dirname} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

export const digest = bytes => createHash('sha256').update(bytes).digest('hex')
const manifest = 'manifest.json'
const allowed = /^(?:[a-z0-9_-]+\/)*[a-z0-9_-]+(?:\.[a-z0-9_-]+)+$/i
export function checkName(name) {
  assert.ok(typeof name === 'string' && allowed.test(name), 'Invalid build output name')
  assert.notEqual(name.toLowerCase(), manifest, 'The manifest is reserved')
  return name
}

async function inventory(dir, prefix = '') {
  const files = []
  for (const entry of await readdir(dir, {withFileTypes: true})) {
    const name = prefix + entry.name
    assert.ok(!entry.isSymbolicLink(), 'Move linked output out of dist before building')
    if (entry.isDirectory()) {
      files.push(...await inventory(join(dir, entry.name), name + '/'))
    } else {
      assert.ok(entry.isFile(), 'Unexpected output type')
      files.push(name)
    }
  }
  return files
}

export function checkPrevious(files, previous) {
  const keys = Object.keys(previous).sort()
  for (const name of keys) checkName(name)
  assert.deepEqual([...files].sort(), [...keys, manifest].sort(),
    'Unexpected or missing files in dist. Preserve the folder elsewhere and rebuild.')
  return keys
}

export async function publish(target, plan) {
  const next = {}
  const seen = new Set()
  for (const [name, body] of plan) {
    checkName(name)
    const key = name.toLowerCase()
    assert.ok(!seen.has(key), 'Colliding output ' + name)
    seen.add(key)
    next[name] = digest(body)
  }
  assert.ok(plan.size > 0)
  await mkdir(target, {recursive: true})
  assert.ok((await lstat(target)).isDirectory(), 'dist must be a real directory')
  const files = await inventory(target)
  const old = []
  if (files.length) {
    assert.ok(files.includes(manifest), 'Existing dist has no manifest. Preserve it elsewhere before building.')
    const previous = JSON.parse(await readFile(join(target, manifest), 'utf8'))
    for (const name of checkPrevious(files, previous)) {
      const current = await readFile(join(target, name))
      assert.equal(digest(current), previous[name], 'Changed output. Preserve it before rebuilding ' + name)
      if (!seen.has(name.toLowerCase())) old.push(name)
    }
  }
  for (const [name, body] of plan) {
    const dest = join(target, name)
    await mkdir(dirname(dest), {recursive:true})
    await writeFile(dest, body)
  }
  // Only outputs belonging to the verified previous build can become stale.
  for (const name of old) await unlink(join(target, name))
  await writeFile(join(target, manifest), JSON.stringify(next, null, 2) + '\n')
  checkPrevious(await inventory(target), next)
  return next
}
