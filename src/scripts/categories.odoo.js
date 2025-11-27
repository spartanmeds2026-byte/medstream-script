import moment from 'moment/moment.js'
import { BlobRepository } from '../repositories/BlobRepository.js'
import CategoryRepository from '../repositories/CategoryRepository.js'
import OdooRepository from '../repositories/odoo.repository.js'

async function syncCategories() {
  const result = await OdooRepository.getCategories()

const categories = await CategoryRepository.getAll()
const categoryKeys = []
for (const category of categories) {
  categoryKeys[category.odoo_id] = category.id
}

for (const category of result) {
  let image = null
  if (category.x_avatar_image) {
    image = await uploadImage(category.x_avatar_image)
    delete category.x_avatar_image
  }

  const body = {
    name: category.name,
    image,
    company_id: 1,
    odoo: category
  }

  if (categoryKeys[category.id]) {
    await CategoryRepository.update(categoryKeys[category.id], body)
  } else {
    const created = await CategoryRepository.create(body)
    categoryKeys[created.odoo_id] = created.id
  }
}

async function uploadImage(binaryData, defaultFormat = 'png') {
  if (!binaryData) return null
  const storage = new BlobRepository()
  const base64 = `data:image/${defaultFormat};base64,${binaryData}`

  const url = await storage.upload(base64, 'products', moment().format('YYYYMMDDHHmmssSSS'))

    return url
  }
}

export default syncCategories
