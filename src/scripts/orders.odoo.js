import ClientRepository from '../repositories/ClientRepository.js'
import OdooRepository from '../repositories/odoo.repository.js'
import OrderRepository from '../repositories/OrderRepository.js'
import ProductRepository from '../repositories/ProductRepository.js'

async function syncOrders() {
  let counter = 0
  const orders = await OdooRepository.getAllOrders()
  const partners = await ClientRepository.getAllClients()
  const dbOrders = await OrderRepository.getAllOrders()
  const orderKeys = []
  for (const order of dbOrders) {
    orderKeys[order.odoo_id] = order
  }

  const partnerKeys = []
  for (const partner of partners) {
    partnerKeys[partner.odoo_id] = partner
  }

  const products = await ProductRepository.getAllProducts()
  const productKeys = []
  for (const product of products) {
    productKeys[product.odoo_id_alt] = product
  }

  for (const order of orders) {
    const lines = await OdooRepository.getOrderLines(order.id)

    const _lines = []
    for (const item of lines) {
      const productSku = item.product_id[0]

      if (item.product_id[1] === 'Shipping Charge') continue
      const product = productKeys[productSku]
      if (!product) {
        continue
      }

      _lines.push({
        product,
        quantity: item.product_uom_qty,
        price: item.price_unit,
        total: item.price_subtotal
      })
    }

    const billing = partnerKeys[order.partner_invoice_id[0].toString()]
    const shipping = await OdooRepository.getShippingAddressById(order.partner_shipping_id[0])
    const customer = partnerKeys[order.partner_id[0].toString()]

    const orderData = {
      id: order.id, // Agregar ID del order
      customer1: customer,
      salesMan: null,
      date: order.date_order || null,
      shipDate: '2025-04-01',
      po: order.name,
      terms: {
        id: order.payment_term_id[0],
        name: order.payment_term_id[1]
      },
      firstNameBilling: billing.name || null,
      lastNameBilling: '',
      address1Billing: billing.street || null,
      address2Billing: billing.street2 || null,
      cityBilling: billing.city || null,
      stateBilling: billing.state_id ? billing.state_id : null,
      zipBilling: billing.zip || null,
      countryBilling: billing.country_id ? billing.country_id : null,
      shippingAddressSelector: {
        id: shipping.id || null,
        first_name: shipping.name || null,
        last_name: '',
        address_1: shipping.street || null,
        address_2: shipping.street2 || null,
        city: shipping.city || null,
        state: shipping.state_id || null,
        zip: shipping.zip || null,
        country: shipping.country_id || null,
        client_id: customer.id // Usar el ID del customer
      },
      addAddress: true,
      firstNameShipping: shipping.name || null,
      lastNameShipping: '',
      address1Shipping: shipping.street || null,
      address2Shipping: shipping.street2 || null,
      cityShipping: shipping.city || null,
      stateShipping: shipping.state_id || null, // Corregir
      zipShipping: shipping.zip || null, // Corregir
      countryShipping: shipping.country_id || null, // Corregir
      priceListProducts: [],
      dataGrid: _lines,
      notes: order.note || null,
      total2: 23.5,
      tax: order.amount_tax,
      submit: true,
      total1: order.amount_total,
      status: 'submitted',
      odoo_id: order.id,
      state: order.state
    }

    if (!orderKeys[order.id.toString()]) {
      const orderCreated = await OrderRepository.create(orderData, 1, order.id.toString())
      await OrderRepository.addClient(orderCreated.id, customer.id)

      for (const line of _lines) {
        await OrderRepository.addLine({ orderId: orderCreated.id, quantity: line.quantity, price: line.price, total: line.total, productId: line.product.id })
      }
    }
    counter++
    console.log('processed', counter)
  }
}

export default syncOrders
