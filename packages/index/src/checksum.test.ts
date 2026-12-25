import t from 'tap'
import fs from 'fs/promises'
import os from 'os'
import path from 'path'

import { checksum } from './checksum.js'
import type { IIndexEntry } from './types.js'

t.test('Test unreadable files', async t => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'checksum-'))
  t.teardown(() => fs.rm(dir, {recursive: true, force: true}))

  const names = ['f1', 'missing1', 'f2', 'missing2', 'f3']
  for (const name of names.filter(name => !name.startsWith('missing'))) {
    await fs.writeFile(path.join(dir, name), name)
  }
  const entries = names.map(filename => ({filename, size: 2, sha1sum: ''}) as IIndexEntry)

  let calls = 0
  const updatedEntries = await new Promise<IIndexEntry[]>((resolve, reject) => {
    checksum(dir, entries, entries, new Date().toISOString(), (err, updated) => {
      calls++
      if (err) {
        return reject(err)
      }
      // wait for further calls of the callback
      setTimeout(() => resolve(updated!), 200)
    })
  })

  t.equal(calls, 1, 'Callback should be called once')
  t.same(updatedEntries.map(e => e.filename), ['f1', 'f2', 'f3'], 'Each readable file is updated once')
  t.same(entries.filter(e => e.sha1sum).map(e => e.filename), ['f1', 'f2', 'f3'], 'Unreadable files have no id')
})
