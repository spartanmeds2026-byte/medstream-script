import { applyFilters } from '../utils/filter.js'
import prisma from '../utils/prisma.js'

export default class ClientRepository {
  static async getAll({ page, limit, filters, sortField, sortOrder }) {
    const _page = page ?? 1
    const _limit = limit ?? null
    const skip = _limit !== null ? (_page - 1) * _limit : null
    const _sortOrder = sortOrder == 1 ? 'asc' : 'desc'
    sortField = sortField ?? 'created_at'

    const whereClause = {}

    if (filters) {
      if (filters.global && filters.global.value) {
        const globalValue = filters.global.value
        whereClause.OR = [
          { name: { contains: globalValue, mode: 'insensitive' } },
          { address: { contains: globalValue, mode: 'insensitive' } }
        ]
      }

      const filterFields = ['data.name', 'data.address']
      filterFields.forEach(field => {
        if (filters[field] && filters[field].constraints[0].value) {
          whereClause[field.split('.')[1]] = {
            startsWith: filters[field].constraints[0].value,
            mode: 'insensitive'
          }
        }
      })
    }

    const _filters = applyFilters([], filters)

    const combinedWhereClause = {
      ...whereClause,
      ..._filters.where
    }

    const results = await prisma.clients.findMany({
      skip: skip !== null ? parseInt(skip) : undefined,
      take: _limit !== null ? parseInt(_limit) : undefined,
      where: {
        ...combinedWhereClause
      },
      orderBy: {
        [sortField]: _sortOrder
      }
    })

    const totalRecords = await prisma.clients.count({
      where: {
        ...combinedWhereClause
      }
    })

    return {
      meta: {
        total: totalRecords
      },
      results
    }
  }

  static async getAllClients() {
    return prisma.clients.findMany()
  }

  static async get(id) {
    id = parseInt(id)
    return prisma.clients.findUnique({
      where: {
        id
      }
    })
  }

  static async create(data, createdBy, odoo) {
    const { firstName, lastName, addressLine1, addressLine2, city, state, picture, phoneNumber, email, company_id } = data

    const picURL = picture.length > 0 ? picture[0].url : undefined
    
    // Truncar campos para cumplir con los límites de la base de datos
    const name = `${firstName || ''} ${lastName || ''}`.trim().substring(0, 100)
    const address = `${addressLine1 || ''}, ${addressLine2 || ''}, ${city || ''}, ${state || ''}`.trim().substring(0, 191)
    const phone = phoneNumber ? phoneNumber.substring(0, 15) : null
    const emailTruncated = email ? email.substring(0, 191) : null
    
    return prisma.clients.create({
      data: {
        name,
        address,
        picture: picURL,
        phone,
        email: emailTruncated,
        data,
        created_by: createdBy ? parseInt(createdBy) : undefined,
        odoo,
        odoo_id: odoo.id.toString(),
        sales_rep_odoo_id: data.x_studio_sales_team ? data.x_studio_sales_team[0] : undefined,
        company_id
      }
    })
  }

  static async update(id, data, updatedBy, odoo) {
    const { firstName, lastName, addressLine1, addressLine2, city, state, picture, phoneNumber, email } = data
    const picURL = picture.length > 0 ? picture[0].url : undefined
    
    // Truncar campos para cumplir con los límites de la base de datos
    const name = `${firstName || ''} ${lastName || ''}`.trim().substring(0, 100)
    const address = `${addressLine1 || ''}, ${addressLine2 || ''}, ${city || ''}, ${state || ''}`.trim().substring(0, 191)
    const phone = phoneNumber ? phoneNumber.substring(0, 15) : null
    const emailTruncated = email ? email.substring(0, 191) : null

    const _updatedBy = updatedBy ? parseInt(updatedBy) : undefined
    id = parseInt(id)
    return prisma.clients.update({
      where: { id },
      data: {
        name,
        address,
        picture: picURL,
        phone,
        email: emailTruncated,
        data,
        updated_by: _updatedBy,
        odoo,
        sales_rep_odoo_id: data.x_studio_sales_team ? data.x_studio_sales_team[0] : undefined
      }
    })
  }

  static async delete(id) {
    id = parseInt(id)
    return prisma.clients.delete({
      where: { id }
    })
  }

  static async getClientByEmail(billingEmail) {
    return prisma.clients.findFirst({
      where: {
        email: billingEmail
      }
    })
  }

  static async assignUser(clientId, userId) {
    clientId = parseInt(clientId)
    userId = parseInt(userId)
    return prisma.client_users.create({
      data: {
        client_id: clientId,
        user_id: userId
      }
    })
  }
}
