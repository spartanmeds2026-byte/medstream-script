import moment from 'moment/moment.js'
import { BlobRepository } from '../repositories/BlobRepository.js'
import CompanyRepository from '../repositories/CompanyRepository.js'
import OdooRepository from '../repositories/odoo.repository.js'
import ProductRepository from '../repositories/ProductRepository.js'

const normalizeSku = (sku) => {
  if (!sku) return null
  return sku.toString().replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
}

const cleanProductTitle = (displayName) => {
  if (!displayName) return ''
  return displayName.replace(/^\[.*?\]\s*/, '').replace(/^\(.*?\)\s*/, '').trim()
}

async function syncProducts() {
  const dbProducts = await ProductRepository.getAllProducts()
const products = await OdooRepository.getProducts()

const dbProductsMap = []
const odooProductsMap = new Map()

for (const product of dbProducts) {
  dbProductsMap[product.odoo_id_alt] = product
}

products.forEach(odooProduct => {
  const normalized = normalizeSku(odooProduct.default_code)
  if (normalized) odooProductsMap.set(normalized, odooProduct)
})

const companiesDB = await CompanyRepository.getAll()
const companyKeys = Object.fromEntries(companiesDB.map(c => [c.name, c.id]))

let count = 0
for (const product of products) {
  try {
    let normalizedSku = normalizeSku(product.default_code)
    if (!normalizedSku) normalizedSku = null

    const image = []
    if (product.image_256) {
      if (product.image_256.includes('http')) {
        const imageName = product.image_256.split('/').pop()
        const key = product.image_256.split('/').pop()
        const url = product.image_256
        const type = `image/${key.split('.').pop()}`
        const originalName = imageName
        const size = 137378
        image.push({
          storage: 's3',
          name: imageName,
          bucket: 'files-formio',
          key,
          url,
          acl: 'public-read',
          size,
          type,
          originalName,
          hash: ''
        })
      } else {
        if (product.image_256) {
          const imageUrl = await uploadImage(product.image_256)
          const imageName = imageUrl.split('/').pop()
          const key = imageUrl.split('/').pop()
          const url = imageUrl
          const type = `image/${key.split('.').pop()}`
          const originalName = imageName
          const size = 137378
          image.push({
            storage: 's3',
            name: imageName,
            bucket: 'files-formio',
            key,
            url,
            acl: 'public-read',
            size,
            type,
            originalName,
            hash: ''
          })
        }
      }
    }

    let companyId = product.company_id ? companyKeys[product.company_id[1]] : undefined
    if (!companyId) {
      if (product.company_id) {
        if (!companyKeys[product.company_id[1]]) {
          const companyCreated = await CompanyRepository.create(product.company_id[1], product.company_id[0])
          companyKeys[product.company_id[1]] = companyCreated.id
          companyId = companyCreated.id
        }
      }
    }

    // if (companyId != 1) continue

    const payload = {
      sku: product.default_code ? product.default_code : '',
      title: cleanProductTitle(product.display_name),
      brand: 'N/a',
      primaryImage: image,
      secondaryImages: [],
      description1: product.description_sale ? product.description_sale : '',
      category: product.categ_id ? product.categ_id[1] : '',
      submit: true,
      quantityAvailable: product.qty_available ? product.qty_available : 0,
      defaultPrice: product.list_price ? product.list_price : 0,
      customerPrice: product.list_price ? product.list_price : 0,
      createdBy: 3,
      company_id: companyId ?? 1,
      category_id: product.categ_id ? product.categ_id[0] : undefined
    }

    if (dbProductsMap[product.id.toString()]) {
      await ProductRepository.update(dbProductsMap[product.id.toString()].id, payload, product)
      // console.log(`✓ Updated: ${product.default_code} - ${cleanProductTitle(product.display_name)}`)
    } else {
      const createdProduct = await ProductRepository.create(
        product.default_code || '',
        payload,
        product
      )
      console.log(`✓ Created: ${createdProduct.sku} - ${createdProduct.title}`)
    }

    count++
    console.log(`Created ${count} of ${products.length}`)
  } catch (error) {
    console.log(error)
  }
}

async function uploadImage(binaryData, defaultFormat = 'png') {
  if (!binaryData) return null
  const storage = new BlobRepository()
  const base64 = `data:image/${defaultFormat};base64,${binaryData}`

  const url = await storage.upload(base64, 'products', moment().format('YYYYMMDDHHmmssSSS'))

  return url
}

async function uploadImagesCollection(images, defaultFormat = 'png') {
  const results = []
  for (const image of images) {
    image.url = image.url.split(',')[1]

    image.url = `data:image/${defaultFormat};base64,${image.url}`
    image.name = image.name.split('.')[0]

    const storage = new BlobRepository()

    const url = await storage.upload(image.url, 'products', image.name.trim() + moment().format('YYYYMMDDHHmmssSSS'))

    results.push({
      url,
      name: image.name
    })
  }

  return results
}

  console.log('Done')
}

export default syncProducts
