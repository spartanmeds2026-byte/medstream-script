import prisma from '../utils/prisma.js'

export default class CompanyRepository {
  static async getAll() {
    const result = await prisma.companies.findMany()

    return result
  }

  static async create(name, id) {
    const result = await prisma.companies.create({
      data: {
        name,
        odoo_id: id
      }
    })

    return result
  }
}
