import { loadCatalog } from '../_lib/catalog.js'
import type { ListMedicinesRequest, ListMedicinesResponse } from '../_lib/contract.js'
import { agentTool, isObject, nonEmptyString, type Validator } from '../_lib/http.js'
import { medicineUse } from '../_lib/medicine-info.js'
import { chain, isPublicKey, productHash } from '../_lib/solana.js'

// POST /api/tools/list-medicines. Agent tool list_medicines (docs/contracts.md, section 2).
// Answers "¿qué remedios puedo comprar?" and "¿para qué sirve?": the catalog medicines whose hash
// the family put in the policy, each with a short summary of its official indication.

const validate: Validator<ListMedicinesRequest> = (body) => {
  if (!isObject(body)) return { ok: false, error: 'body must be an object' }
  if (!nonEmptyString(body.policy) || !isPublicKey(body.policy)) return { ok: false, error: 'policy must be a base58 address' }
  return { ok: true, value: { policy: body.policy } }
}

export async function listMedicines(body: ListMedicinesRequest): Promise<ListMedicinesResponse> {
  const [data, policy] = await Promise.all([loadCatalog(), chain().readPolicy(body.policy)])
  if (!policy) return { ok: false, reason: 'POLICY_NOT_FOUND' }

  const allowed = new Set(policy.products)
  const medicines = data.products
    .filter((p) => allowed.has(Buffer.from(productHash(p.id)).toString('hex')))
    .map((p) => ({ id: p.id, name: p.name, requires_prescription: p.requires_prescription, use: medicineUse(p.id) }))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'))
  return { ok: true, medicines }
}

export const POST = agentTool(validate, listMedicines)
