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
    console.log('Starting categories sync cron job...')
    
    // Importar y ejecutar el script directamente
    const { default: syncCategories } = await import('../../src/scripts/categories.odoo.js')
    await syncCategories()
    
    console.log('Categories sync completed')

    res.status(200).json({ 
      success: true, 
      message: 'Categories sync completed',
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Categories sync error:', error)
    res.status(500).json({ 
      success: false, 
      error: error.message,
      timestamp: new Date().toISOString()
    })
  }
} 