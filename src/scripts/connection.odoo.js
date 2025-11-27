import OdooRepository from '../repositories/odoo.repository.js'

const result = await OdooRepository.getProductsByPriceList(4)

console.log(result)
