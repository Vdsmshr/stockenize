import test from 'node:test'
import assert from 'node:assert/strict'
import { createTestDatabase } from '../scripts/database-harness.mjs'

test('private avatar bucket permits only the authenticated user’s fixed avatar path', async () => {
  const db = await createTestDatabase()
  try {
    const first = '00000000-0000-4000-8000-000000000001'
    const second = '00000000-0000-4000-8000-000000000002'
    const bucket = (await db.query("select public, file_size_limit, allowed_mime_types from storage.buckets where id = 'profile-avatars'")).rows[0]
    assert.equal(bucket.public, false)
    assert.equal(Number(bucket.file_size_limit), 2097152)
    assert.deepEqual(bucket.allowed_mime_types, ['image/jpeg', 'image/png', 'image/webp'])
    const identity = id => db.query("select set_config('request.jwt.claim.sub', $1, false)", [id])
    const insert = path => db.query("insert into storage.objects values ('profile-avatars', $1)", [path])
    await db.exec('set role authenticated')
    await identity(first)
    await insert(`${first}/avatar`)
    await assert.rejects(insert(`${second}/avatar`), /row-level security/)
    await assert.rejects(insert(`${first}/nested/avatar`), /row-level security/)
    assert.equal((await db.query('select name from storage.objects')).rows.length, 1)
    await assert.rejects(db.query('update storage.objects set name=$1', [`${second}/avatar`]), /row-level security/)
    await identity(second)
    assert.equal((await db.query('select name from storage.objects')).rows.length, 0)
    assert.equal((await db.query('update storage.objects set name=name returning name')).rows.length, 0)
    assert.equal((await db.query('delete from storage.objects returning name')).rows.length, 0)
    await identity(first)
    assert.equal((await db.query('delete from storage.objects returning name')).rows.length, 1)
  } finally {
    await db.close()
  }
})
