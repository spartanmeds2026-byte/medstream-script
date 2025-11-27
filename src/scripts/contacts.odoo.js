import ClientRepository from '../repositories/ClientRepository.js'
import OdooRepository from '../repositories/odoo.repository.js'
import RoleRepository from '../repositories/RoleRepository.js'
import { randomUUID } from 'crypto'
import { UserRepository } from '../repositories/UserRepository.js'
import CompanyRepository from '../repositories/CompanyRepository.js'

async function syncContacts() {
  const contacts = await OdooRepository.getAllContacts()

  const companiesDB = await CompanyRepository.getAll()
  const companyKeys = []
  for (const company of companiesDB) {
    companyKeys[company.name] = company.id
  }

  const dbClients = await ClientRepository.getAllClients()
  const clientIds = []
  for (const client of dbClients) {
    clientIds[client.odoo_id] = client
  }

  let count = 0
  for (const contact of contacts) {
    // if (!contact.email) {
    //   console.log(contact)
    //   continue
    // }
    const image = []
    if (contact.avatar_1920) {
      // check if images is an url
      if (contact.avatar_1920.includes('http')) {
        const imageName = contact.avatar_1920.split('/').pop()
        const key = contact.avatar_1920.split('/').pop()
        const url = contact.avatar_1920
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

    const companyId = contact.company_id ? companyKeys[contact.company_id[1]] : undefined
    // if (companyId) {
    //   continue
    // }

    if (!companyId) {
      if (!contact.company_id) {
        contact.company_id = null
      }

      // if (!companyKeys[contact.company_id[1]]) {
      //   const companyCreated = await CompanyRepository.create(contact.company_id[1], contact.company_id[0])
      //   companyKeys[contact.company_id[1]] = companyCreated.id
      //   companyId = companyCreated.id
      // }
    }

    const payload = {
      firstName: contact.display_name ? contact.display_name : '',
      lastName: '',
      addressLine1: contact.contact_address_inline ? contact.contact_address_inline : '',
      addressLine2: '',
      city: contact.city ? contact.city : '',
      state: contact.state_id ? contact.state_id[1] : '',
      zipCode: contact.zip ? contact.zip : '',
      phoneNumber: contact.phone ? contact.phone : '',
      email: contact.email ? contact.email : '',
      picture: image,
      submit: true,
      company_id: undefined
    }

    if (clientIds[contact.id]) {
      
      await ClientRepository.update(clientIds[contact.id].id, payload, null, contact)
      const relation = await UserRepository.getByContactId(clientIds[contact.id].id)
      
      if (relation) {
        const userData = {
          sales_rep_object: contact.x_studio_sales_team ?? undefined,
          payment_terms_object: contact.property_payment_term_id ?? undefined
        }

        await UserRepository.update(relation.user_id, userData)
      } else {
        console.log(`No user relation found for client ${clientIds[contact.id].id}`)
      }
    } else {
      const client = await ClientRepository.create(payload, null, contact)

      const userData = {
        first_name: contact.display_name ? contact.display_name : '',
        last_name: '',
        email: contact.email ? contact.email : '',
        picture: '',
        password: randomUUID(),
        rep: contact.x_studio_sales_team ?? undefined,
        term: contact.property_payment_term_id ?? undefined
      }

      const user = await UserRepository.create(userData)

      await ClientRepository.assignUser(client.id, user.id)
      await RoleRepository.assignUserRole(5, user.id)
    }

    count++
    console.log(`Created ${count} of ${contacts.length}`)
  }

  console.log('Done')
}

export default syncContacts
