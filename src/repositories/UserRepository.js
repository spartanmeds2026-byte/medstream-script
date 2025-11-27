import { randomUUID, createHash } from 'crypto'
import prisma from '../utils/prisma.js'

export class UserRepository {
  static async getAll ({ page, limit }) {
    const _page = page ?? 1
    const _limit = limit ?? null
    const skip = _limit !== null ? (_page - 1) * _limit : null

    const users = await prisma.users.findMany({
      skip: skip !== null ? parseInt(skip) : undefined,
      take: _limit !== null ? parseInt(_limit) : undefined
    })

    const totalRecords = await prisma.users.count()

    return {
      meta: {
        total: totalRecords
      },
      results: users
    }
  }

  static async get (id) {
    id = parseInt(id)
    const user = await prisma.users.findUnique({
      where: {
        id
      }
    })

    return user
  }

  static async getByEmail (email, select = undefined) {
    const user = await prisma.users.findFirst({
      where: {
        email
      },
      select
    })

    return user
  }

  static async verifyPassword (user, password) {
    const userPassword = password + user.email + user.password_token
    const hash = createHash('sha256').update(userPassword).digest('hex')

    const passwordsMatch = user.password === hash

    return passwordsMatch
  }

  static async create (data) {
    const passwordToken = randomUUID()
    const password = data.password + data.email + passwordToken
    const hash = createHash('sha256').update(password).digest('hex')

    const role = await prisma.roles.findFirst({
      where: { key: data.role }
    })

    if (!role) {
      throw new Error('Role not found')
    }

    const userData = {
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      password: hash,
      password_token: passwordToken,
      company_id: data.company_id,
      sales_rep_object: data.rep,
      payment_terms_object: data.term
    }

    const createdUser = await prisma.users.create({
      data: userData
    })

    return createdUser
  }

  static async update (id, data) {
    id = parseInt(id)
    const updatedUser = await prisma.users.update({
      where: {
        id
      },
      data
    })

    return updatedUser
  }

  static async delete (id) {
    id = parseInt(id)
    const deletedUser = await prisma.users.delete({
      where: {
        id
      }
    })

    return deletedUser
  }

  static async hash (user, password) {
    const userPassword = password + user.email + user.password_token
    const hash = createHash('sha256').update(userPassword).digest('hex')

    return hash
  }

  static async getByContactId(contactId) {
    contactId = parseInt(contactId)
    const result = await prisma.client_users.findFirst({
      where: {
        client_id: contactId
      }
    })

    return result
  }
}
