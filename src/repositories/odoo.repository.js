// import dotenv library
import xmlrpc from 'xmlrpc'
import 'dotenv/config'
import { promisify } from 'util'

export default class OdooRepository {
  static apiKey = process.env.ODOO_API_KEY
  static url = process.env.ODOO_URL
  static dbName = 'pait-main-20457078'
  static username = 'team@infraxio.com'

  static async getData() {
    const server = xmlrpc.createClient({ url: OdooRepository.url + '/xmlrpc/2/common' })

    const dbName = OdooRepository.dbName

    server.methodCall('authenticate', [dbName, 'general@s9-consulting.com', OdooRepository.apiKey, {}], function (error, value) {
      if (error) {
        console.error('Error:', error)
      } else {
        console.log('Autenticación exitosa:', value)
      }
    })
  }

  static async getProducts() {
    const common = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/common` })
    const object = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/object` })

    const methodCall = promisify(common.methodCall).bind(common)
    const objectCall = promisify(object.methodCall).bind(object)

    try {
      const uid = await methodCall('authenticate', [this.dbName, this.username, this.apiKey, {}])
      if (!uid) throw new Error('Authentication error')

      const products = await objectCall('execute_kw', [
        this.dbName,
        uid,
        this.apiKey,
        'product.product',
        'search_read',
        [],
        {}
      ])

      return products
    } catch (error) {
      console.log(error, 'error')
      return []
    }
  }

  static async getCategories() {
    const common = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/common` })
    const object = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/object` })

    const methodCall = promisify(common.methodCall).bind(common)
    const objectCall = promisify(object.methodCall).bind(object)

    try {
      const uid = await methodCall('authenticate', [
        this.dbName,
        this.username,
        this.apiKey,
        {}
      ])
      if (!uid) throw new Error('Authentication error')

      const categories = await objectCall('execute_kw', [
        this.dbName,
        uid,
        this.apiKey,
        'product.category',
        'search_read',
        [[]],
        {}
      ])

      return categories
    } catch (error) {
      console.error('Error fetching categories:', error)
      return []
    }
  }

  static async getShippingAddressById(shippingPartnerId) {
    const common = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/common` })
    const object = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/object` })

    const methodCall = promisify(common.methodCall).bind(common)
    const objectCall = promisify(object.methodCall).bind(object)

    try {
      const uid = await methodCall('authenticate', [this.dbName, this.username, this.apiKey, {}])
      if (!uid) throw new Error('Auth error')

      const [shippingAddress] = await objectCall('execute_kw', [
        this.dbName,
        uid,
        this.apiKey,
        'res.partner',
        'search_read',
        [[['id', '=', shippingPartnerId]]],
        {
          fields: ['name', 'type', 'street', 'street2', 'city', 'zip', 'state_id', 'country_id', 'email', 'phone'],
          context: { allowed_company_ids: [1] }
        }
      ])

      return shippingAddress || null
    } catch (error) {
      console.error(`Error getting shipping address with ID ${shippingPartnerId}:`, error.message)
      return null
    }
  }

  static async getOrderLines(orderId) {
    const common = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/common` })
    const object = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/object` })

    const methodCall = promisify(common.methodCall).bind(common)
    const objectCall = promisify(object.methodCall).bind(object)

    try {
      const uid = await methodCall('authenticate', [this.dbName, this.username, this.apiKey, {}])
      if (!uid) throw new Error('Auth error')

      const orderLines = await objectCall('execute_kw', [
        this.dbName,
        uid,
        this.apiKey,
        'sale.order.line',
        'search_read',
        [[['order_id', '=', orderId]]],
        {
          fields: ['product_id', 'name', 'product_uom_qty', 'price_unit', 'price_subtotal'],
          context: { allowed_company_ids: [1] }
        }
      ])

      return orderLines
    } catch (error) {
      console.error(`Error fetching lines for order ${orderId}:`, error.message)
      return []
    }
  }

  static async getAllOrders() {
    const common = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/common` })
    const object = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/object` })

    const methodCall = promisify(common.methodCall).bind(common)
    const objectCall = promisify(object.methodCall).bind(object)

    try {
      const uid = await methodCall('authenticate', [this.dbName, this.username, this.apiKey, {}])
      if (!uid) throw new Error('Auth error')

      const orders = await objectCall('execute_kw', [
        this.dbName,
        uid,
        this.apiKey,
        'sale.order',
        'search_read',
        [],
        {
          context: { allowed_company_ids: [1] }
        }
      ])

      return orders
    } catch (error) {
      console.error('Error fetching orders:', error.message)
      return []
    }
  }

  static async getAllContacts() {
    const common = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/common` })
    const object = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/object` })

    const methodCall = promisify(common.methodCall).bind(common)
    const objectCall = promisify(object.methodCall).bind(object)

    try {
      const uid = await methodCall('authenticate', [this.dbName, this.username, this.apiKey, {}])
      if (!uid) throw new Error('Auth error')

      const contacts = await objectCall('execute_kw', [
        this.dbName,
        uid,
        this.apiKey,
        'res.partner',
        'search_read',
        [],
        { context: { allowed_company_ids: [1] } }
      ])

      return contacts
    } catch (error) {
      console.log(error)
      return []
    }
  }

  static async getContact(contactId) {
    const common = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/common` })
    const object = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/object` })

    const methodCall = promisify(common.methodCall).bind(common)
    const objectCall = promisify(object.methodCall).bind(object)

    try {
      const uid = await methodCall('authenticate', [this.dbName, this.username, this.apiKey, {}])
      if (!uid) throw new Error('Authentication error')

      const contactData = await objectCall('execute_kw', [
        this.dbName,
        uid,
        this.apiKey,
        'res.partner',
        'search_read',
        [[['id', '=', contactId]]],
        { context: { allowed_company_ids: [1] } }
      ])

      if (contactData.length === 0) {
        return null
      }

      return contactData[0]
    } catch (error) {
      console.error('Error fetching contact:', error)
      return null
    }
  }

  static async getProductPriceForCustomer(productId, customerId) {
    const common = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/common` })
    const object = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/object` })

    const methodCall = promisify(common.methodCall).bind(common)
    const objectCall = promisify(object.methodCall).bind(object)

    try {
      const uid = await methodCall('authenticate', [this.dbName, this.username, this.apiKey, {}])
      if (!uid) throw new Error('Authentication error')

      // Obtener información del cliente, incluyendo la lista de precios
      const customerData = await objectCall('execute_kw', [
        this.dbName,
        uid,
        this.apiKey,
        'res.partner',
        'read',
        [[customerId]],
        { fields: ['property_product_pricelist'] }
      ])

      const priceListId = customerData?.[0]?.property_product_pricelist?.[0] || null

      // Si el cliente no tiene una lista de precios, se usará el precio normal
      if (!priceListId) {
        console.log(`Cliente ${customerId} no tiene lista de precios. Se usará el precio normal del producto.`)
        return await this.getDefaultProductPrice(productId, uid, objectCall)
      }

      // Buscar precio en la lista de precios del cliente
      const priceListItem = await objectCall('execute_kw', [
        this.dbName,
        uid,
        this.apiKey,
        'product.pricelist.item',
        'search_read',
        [[['pricelist_id', '=', priceListId], ['product_tmpl_id', '=', productId]]],
        { fields: ['fixed_price'] }
      ])

      if (!priceListItem.length) {
        return await this.getDefaultProductPrice(productId, uid, objectCall)
      }

      return priceListItem[0].fixed_price
    } catch (error) {
      console.error('Error:', error)
      return null
    }
  }

  static async getDefaultProductPrice(productId, uid, objectCall) {
    const productData = await objectCall('execute_kw', [
      this.dbName,
      uid,
      this.apiKey,
      'product.template',
      'read',
      [[productId]],
      { fields: ['list_price'] }
    ])

    return productData?.[0]?.list_price || 0
  }

  static async getShippingAddresses(partnerId) {
    const common = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/common` })
    const object = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/object` })

    const methodCall = promisify(common.methodCall).bind(common)
    const objectCall = promisify(object.methodCall).bind(object)

    try {
      const uid = await methodCall('authenticate', [this.dbName, this.username, this.apiKey, {}])
      if (!uid) throw new Error('Authentication error')

      const addresses = await objectCall('execute_kw', [
        this.dbName,
        uid,
        this.apiKey,
        'res.partner',
        'search_read',
        [[['parent_id', '=', partnerId], ['type', '=', 'delivery']]], // Filtra por direcciones de envío
        { fields: ['id', 'name', 'street', 'street2', 'city', 'state_id', 'zip', 'country_id'] }
      ])

      return addresses
    } catch (error) {
      console.error('Error getting shipping addresses:', error)
      return []
    }
  }

  static async getSalesReps() {
    const common = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/common` })
    const object = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/object` })

    const methodCall = promisify(common.methodCall).bind(common)
    const objectCall = promisify(object.methodCall).bind(object)

    try {
      const uid = await methodCall('authenticate', [this.dbName, this.username, this.apiKey, {}])
      if (!uid) throw new Error('Authentication error')

      const salesReps = await objectCall('execute_kw', [
        this.dbName,
        uid,
        this.apiKey,
        'x_sales_team', // Modelo
        'search_read',
        [[]], // Traer todos
        {
          limit: 100,
          context: {
            lang: 'en_US',
            tz: 'America/New_York',
            uid,
            allowed_company_ids: [1]
          }
        }
      ])

      return salesReps
    } catch (error) {
      console.error('Error fetching sales representatives:', error)
      return []
    }
  }

  static async getPaymentTerms() {
    const common = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/common` })
    const object = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/object` })

    const methodCall = promisify(common.methodCall).bind(common)
    const objectCall = promisify(object.methodCall).bind(object)

    try {
      const uid = await methodCall('authenticate', [this.dbName, this.username, this.apiKey, {}])
      if (!uid) throw new Error('Authentication error')

      const paymentTerms = await objectCall('execute_kw', [
        this.dbName,
        uid,
        this.apiKey,
        'account.payment.term',
        'name_search',
        [],
        {
          name: '',
          operator: 'ilike',
          args: [],
          limit: 100,
          context: {
            lang: 'en_US',
            tz: 'America/New_York',
            uid,
            allowed_company_ids: [1]
          }
        }
      ])

      return paymentTerms
    } catch (error) {
      console.error('Error fetching payment terms:', error)
      return []
    }
  }

  static async getProductsByPriceList(pricelistId) {
    const common = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/common` })
    const object = xmlrpc.createClient({ url: `${this.url}/xmlrpc/2/object` })

    const methodCall = promisify(common.methodCall).bind(common)
    const objectCall = promisify(object.methodCall).bind(object)

    try {
      const uid = await methodCall('authenticate', [this.dbName, this.username, this.apiKey, {}])
      if (!uid) throw new Error('Authentication error')

      const products = await objectCall('execute_kw', [
        this.dbName,
        uid,
        this.apiKey,
        'product.pricelist.item',
        'search_read',
        [[['pricelist_id', '=', pricelistId]]],
        {}
      ])

      return products
    } catch (error) {
      console.error('Error fetching products from price list:', error)
      return []
    }
  }
}
