import OdooRepository from '../repositories/odoo.repository.js'
import OrderRepository from '../repositories/OrderRepository.js'

async function updateOrderStatus() {
  // Obtener todas las órdenes de la base de datos local
  const dbOrders = await OrderRepository.getAllOrders()
  
  // Crear mapa de orders por order_number para búsqueda rápida
  const orderByNumber = {}
  for (const order of dbOrders) {
    orderByNumber[order.odoo_id] = order // asumiendo que 'po' es el order_number
  }
  
  // Obtener todas las órdenes de Odoo
  const odooOrders = await OdooRepository.getAllOrders()
  
  let updatedCount = 0
  let processedCount = 0

  for (const odooOrder of odooOrders) {
    const existingOrder = orderByNumber[odooOrder.id]
    if (existingOrder) {
      // Solo actualizar si el status es diferente
      if (existingOrder.state !== odooOrder.state) {
        await OrderRepository.updateOrderStatus(existingOrder.id, odooOrder.state)
        console.log(`Updated order ${odooOrder.name} status from ${existingOrder.state} to: ${odooOrder.state}`)
        updatedCount++
      }
    }
    processedCount++
  }
  
  console.log(`Processed ${processedCount} orders, updated ${updatedCount} statuses`)
}

export default updateOrderStatus
