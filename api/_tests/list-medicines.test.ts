import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import type { ListMedicinesResponse } from '../_lib/contract.js'
import { MEDICINE_INFO } from '../_lib/medicine-info.js'
import { productHash } from '../_lib/solana.js'
import { POST } from '../tools/list-medicines.js'
import { guestPolicy, POLICY, withFakeChain } from './fake-chain.js'
import { toolRequest, withSecret } from './helpers.js'

const hash = (id: string) => Buffer.from(productHash(id)).toString('hex')

beforeEach(() => {
  withFakeChain(guestPolicy({ products: [hash('losartan-50mg-30'), hash('corodin-50mg-30')] }))
})

async function list(policy = POLICY): Promise<ListMedicinesResponse> {
  const res = await POST(toolRequest({ policy }))
  assert.equal(res.status, 200)
  return (await res.json()) as ListMedicinesResponse
}

test('lists only the medicines the family allowed, by name, each with what it is for', () =>
  withSecret(async () => {
    const out = await list()
    assert.ok(out.ok)
    assert.deepEqual(
      out.medicines.map((m) => m.id),
      ['corodin-50mg-30', 'losartan-50mg-30'],
    )
    const losartan = out.medicines.find((m) => m.id === 'losartan-50mg-30')
    assert.equal(losartan?.name, 'Losartán 50 mg, 30 comprimidos')
    assert.equal(losartan?.requires_prescription, true)
    assert.equal(losartan?.use, 'Se usa para tratar la presión alta.')
  }))

test('a catalog medicine the policy does not allow is not listed', () =>
  withSecret(async () => {
    const out = await list()
    assert.ok(out.ok)
    assert.ok(!out.medicines.some((m) => m.id === 'amlodipino-5mg-30'))
  }))

test('a policy address with no account is refused with a reason', () =>
  withSecret(async () => {
    const out = await list('11111111111111111111111111111112')
    assert.deepEqual(out, { ok: false, reason: 'POLICY_NOT_FOUND' })
  }))

test('a body without a valid policy is a 400', () =>
  withSecret(async () => {
    const res = await POST(toolRequest({ policy: 'not-an-address' }))
    assert.equal(res.status, 400)
  }))

test('every summary is short, has no dose and names its ISP record', () => {
  for (const [id, info] of Object.entries(MEDICINE_INFO)) {
    assert.ok(info.use.length <= 140, `${id}: summary too long`)
    assert.doesNotMatch(info.use, /\d+\s*(mg|mcg|ml|g)\b|\bveces\b|\bal día\b|\bcada\b/i, `${id}: the spoken summary must not carry a dose`)
    assert.match(info.source.registry, /^F-\d+\/\d{2}$/, `${id}: registry`)
    assert.ok(info.source.url.endsWith(info.source.registry), `${id}: url`)
    assert.doesNotMatch(info.source.indication, /\b\d+\s*(mg|mcg|ml)\b.*(al día|vez|veces)/i, `${id}: indication carries a dosing schedule`)
  }
})
