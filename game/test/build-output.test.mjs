import test from 'node:test'
import assert from 'node:assert/strict'
import {checkName, checkPrevious} from '../tools/output.mjs'

test('A build cannot silently ship extra recordings or leave expired chunks', () => {
  const files = ['manifest.json', 'mapa/index.html', 'assets/index-JS15.js']
  const old = {'mapa/index.html':'a', 'assets/index-JS15.js':'b'}
  assert.equal(checkPrevious(files,old).length,2)
  assert.throws(() => checkPrevious([...files,'extra-track.mp3'],old))
  assert.throws(() => checkPrevious(files.slice(1),old))
  assert.throws(() => checkPrevious(files,{...old,'old.js':'c'}))
})

test('Build output names are relative and leave the manifest to the writer', () => {
  for (const name of ['index.html','mapa/aventura.js','assets/fonts/inter/inter-latin-variable.woff2']) {
    assert.equal(checkName(name),name)
  }
  for (const name of ['manifest.json','../other.js','/file.js','./name.js','name','', 'x\\other.js']) {
    assert.throws(() => checkName(name))
  }
})
