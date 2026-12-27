import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

const read = name => readFile(new URL('../../' + name, import.meta.url), 'utf8')

test('Source and player distinguish the software terms from the reserved story, characters and GEN', async () => {
  assert.match(await read('LICENSE'), /Apache License\s+Version 2\.0/)
  for (const name of ['README.md', 'NOTICE.md', 'game/index.html', 'game/public/credits.txt', 'game/src/viento/main.js']) {
    const copy = await read(name)
    assert.match(copy, /Apache (?:License, Version |License |)(?:2\.0)/i, name)
    assert.match(copy, /all rights reserved in the story, characters.*GEN/i, name)
  }
})
