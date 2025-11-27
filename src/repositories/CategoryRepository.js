import prisma from '../utils/prisma.js'

export default class CategoryRepository {
  static async getAll() {
    const result = await prisma.categories.findMany()

    return result
  }

  static async create(data) {
    const { name, image, company_id, odoo } = data
    
    // Check if user exists before setting created_by
    let created_by = null
    if (odoo.create_uid && odoo.create_uid[0]) {
      const user = await prisma.users.findUnique({
        where: { id: odoo.create_uid[0] }
      })
      created_by = user ? odoo.create_uid[0] : null
    }
    
    const result = await prisma.categories.create({
      data: {
        name,
        image,
        company_id,
        odoo,
        odoo_id: odoo.id,
        created_at: new Date(odoo.create_date),
        created_by
      }
    })

    return result
  }

  static async update(id, data) {
    id = parseInt(id)
    const { name, image, company_id, odoo } = data
    
    // Check if user exists before setting updated_by
    let updated_by = null
    if (odoo.write_uid && odoo.write_uid[0]) {
      const user = await prisma.users.findUnique({
        where: { id: odoo.write_uid[0] }
      })
      updated_by = user ? odoo.write_uid[0] : null
    }
    
    const result = await prisma.categories.update({
      where: { id },
      data: {
        name,
        image,
        company_id,
        odoo,
        odoo_id: odoo.id,
        updated_at: new Date(odoo.write_date),
        updated_by
      }
    })

    return result
  }
}
