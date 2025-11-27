import { decodeToken } from '../utils/JWToken.js'
import { response } from '../utils/response.js'

export const verifyAuth = async (req, res, next) => {
  const token = req.cookies.access_token
  if (!token) { return res.status(401).json(response(401, 'Unauthorized')) }

  try {
    const decoded = decodeToken(token)

    if (decoded.exp * 1000 < Date.now()) { return res.status(403).json(response(401, 'Unauthorized')) }

    req.auth_user = decoded
    next()
  } catch (error) {
    return res.status(401).json(response(401, 'Unauthorized'))
  }
}
