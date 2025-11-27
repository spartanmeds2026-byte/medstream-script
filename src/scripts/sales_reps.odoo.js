import OdooRepository from '../repositories/odoo.repository.js'
import SalesRepRepository from '../repositories/SalesRepRepository.js'

async function syncSalesReps() {
  const result = await OdooRepository.getSalesReps()

const reps = await SalesRepRepository.getAll()
const repKeys = []
for (const rep of reps) {
  repKeys[rep.odoo_id] = rep.id
}

for (const rep of result) {
  if (repKeys[rep.id]) {
    await SalesRepRepository.update(repKeys[rep.id], rep.display_name, (rep.x_studio_partner_phone ? rep.x_studio_partner_phone : undefined), (rep.x_studio_partner_email ? rep.x_studio_partner_email : undefined))
    continue
  }

  const created = await SalesRepRepository.create(rep.display_name, rep.id, (rep.x_studio_partner_phone ? rep.x_studio_partner_phone : undefined), (rep.x_studio_partner_email ? rep.x_studio_partner_email : undefined))

    repKeys[created.odoo_id] = created.name
  }
}

export default syncSalesReps
