import updateOrderStatus from '../../src/scripts/updateOrder.odoo.js'

export default async function handler(req, res) {
  try {
    await updateOrderStatus()
    res.status(200).json({ message: 'Order status update completed' })
  } catch (error) {
    console.error('Error updating order status:', error)
    res.status(500).json({ error: 'Failed to update order status' })
  }
}
