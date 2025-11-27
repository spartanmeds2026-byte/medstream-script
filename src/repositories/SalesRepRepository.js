import prisma from '../utils/prisma.js'

export default class SalesRepRepository {
  static async getAll() {
    const result = await prisma.sales_reps.findMany()

    return result
  }

  static async create(name, id, phone, email) {
    const result = await prisma.sales_reps.create({
      data: {
        name,
        odoo_id: id,
        phone,
        email
      }
    })

    return result
  }

  static async update(id, name, phone, email) {
    id = parseInt(id)
    const result = await prisma.sales_reps.update({
      where: { id },
      data: {
        name,
        phone,
        email
      }
    })

    return result
  }
}
