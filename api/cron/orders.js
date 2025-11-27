export default async function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  // Verificar que es una llamada de cron de Vercel
  const authHeader = req.headers.authorization
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ message: 'Unauthorized' })
  }

  try {
    console.log('Starting orders sync cron job...')
    
    // Importar y ejecutar el script directamente
    const { default: syncOrders } = await import('../../src/scripts/orders.odoo.js')
    await syncOrders()
    
    console.log('Orders sync completed')

    res.status(200).json({ 
      success: true, 
      message: 'Orders sync completed',
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Orders sync error:', error)
    res.status(500).json({ 
      success: false, 
      error: error.message,
      timestamp: new Date().toISOString()
    })
  }
} 