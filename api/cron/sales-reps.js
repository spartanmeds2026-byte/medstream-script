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
    console.log('Starting sales reps sync cron job...')
    
    // Importar y ejecutar el script directamente
    const { default: syncSalesReps } = await import('../../src/scripts/sales_reps.odoo.js')
    await syncSalesReps()
    
    console.log('Sales reps sync completed')

    res.status(200).json({ 
      success: true, 
      message: 'Sales reps sync completed',
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Sales reps sync error:', error)
    res.status(500).json({ 
      success: false, 
      error: error.message,
      timestamp: new Date().toISOString()
    })
  }
} 