import OdooRepository from '../repositories/odoo.repository.js'
import PaymentTermRepository from '../repositories/PaymentTermRepository.js'

async function syncPaymentTerms() {
  const result = await OdooRepository.getPaymentTerms()

const reps = await PaymentTermRepository.getAll()
const repKeys = []
for (const rep of reps) {
  repKeys[rep.odoo_id] = rep.name
}

for (const rep of result) {
  if (repKeys[rep.id]) {
    continue
  }

  const created = await PaymentTermRepository.create(rep[1], rep[0])

    repKeys[created.odoo_id] = created.name
  }
}

export default syncPaymentTerms
