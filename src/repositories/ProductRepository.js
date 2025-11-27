import { applyFilters } from '../utils/filter.js'
import prisma from '../utils/prisma.js'

export default class ProductRepository {
  static async getAll({ page, limit, filters, sortField, sortOrder }) {
    const _page = page ?? 1
    const _limit = limit ?? null
    const skip = _limit !== null ? (_page - 1) * _limit : null
    const _sortOrder = sortOrder == 1 ? 'asc' : 'desc'
    sortField = sortField ?? 'created_at'

    const whereClause = {
      active: true
    }

    if (filters) {
      if (filters.global && filters.global.value) {
        const globalValue = filters.global.value
        whereClause.OR = [
          { brand: { contains: globalValue, mode: 'insensitive' } },
          { sku: { contains: globalValue, mode: 'insensitive' } },
          { title: { contains: globalValue, mode: 'insensitive' } },
          { description: { contains: globalValue, mode: 'insensitive' } },
          { price: { contains: globalValue, mode: 'insensitive' } }
        ]
      }

      const filterFields = ['data.brand', 'data.sku', 'data.title', 'data.description', 'data.price']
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

    const results = await prisma.products.findMany({
      skip: skip !== null ? parseInt(skip) : undefined,
      take: _limit !== null ? parseInt(_limit) : undefined,
      where: {
        ...combinedWhereClause
      },
      orderBy: {
        [sortField]: _sortOrder
      }
    })

    const totalRecords = await prisma.products.count({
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

  static async getAllProducts() {
    const results = await prisma.products.findMany()

    return results
  }

  static async get(id) {
    id = parseInt(id)
    const module = await prisma.products.findFirst({
      where: {
        id,
        active: true
      }
    })
    if (!module) {
      return null
    }

    return module
  }

  static async getByOdooId(id) {
    id = parseInt(id)
    const module = await prisma.products.findFirst({
      where: {
        odoo_id: id,
        active: true
      }
    })

    if (!module) {
      return null
    }

    return module
  }

  static async getIn(ids) {
    ids = ids.map((id) => parseInt(id))
    const result = await prisma.products.findMany({
      where: {
        id: {
          in: ids
        }
      }
    })

    return result
  }

  static async getBySku(sku) {
    const result = await prisma.products.findFirst({
      where: {
        sku,
        active: true
      }
    })
    if (!result) {
      return null
    }

    return result
  }

  static async create(sku, data, odoo) {
    const { brand, primaryImage, secondaryImages, title, description1, category, defaultPrice, customerPrice, quantityAvailable, company_id, category_id } = data

    let image = null
    if (primaryImage?.length > 0) {
      image = primaryImage[0]?.url || null
    } else if (secondaryImages?.length > 0) {
      image = secondaryImages[0]?.url || null
    }

    const quantity = quantityAvailable !== undefined ? parseInt(quantityAvailable, 10) : null

    const product = await prisma.products.create({
      data: {
        sku,
        title,
        description: description1,
        brand: brand || null,
        image,
        category,
        default_price: defaultPrice ? parseFloat(defaultPrice) : null,
        customer_price: customerPrice ? parseFloat(customerPrice) : null,
        quantity,
        data,
        active: true,
        odoo,
        odoo_id: odoo.product_tmpl_id[0].toString(),
        odoo_id_alt: odoo.id.toString(),
        company_id,
        category_id,
        type: odoo.type || undefined
      }
    })

    return product
  }

  static async update(id, data, odoo) {
    const { sku, brand, primaryImage, secondaryImages, title, description1, category, defaultPrice, customerPrice, quantityAvailable, updatedBy, category_id } = data
    const _updatedBy = updatedBy ? parseInt(updatedBy) : undefined

    let image = null
    if (primaryImage?.length > 0) {
      image = primaryImage[0].url
    } else if (secondaryImages?.length > 0) {
      image = secondaryImages[0].url
    }

    id = parseInt(id)

    const product = await prisma.products.update({
      where: { id },
      data: {
        sku,
        title,
        description: description1,
        brand: brand ?? null,
        image,
        category,
        default_price: defaultPrice ? parseFloat(defaultPrice) : null,
        customer_price: customerPrice ? parseFloat(customerPrice) : null,
        quantity: quantityAvailable,
        data,
        updated_by: _updatedBy,
        active: true,
        odoo,
        category_id,
        type: odoo.type || undefined
      }
    })

    return product
  }

  static async delete(id) {
    id = parseInt(id)
    const module = await prisma.products.delete({
      where: { id }
    })

    return module
  }

  static async archive(id) {
    id = parseInt(id)

    return prisma.products.update({
      where: { id },
      data: { active: false }
    })
  }
}
