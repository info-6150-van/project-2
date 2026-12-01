import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose'
import { checkAccessCode, HttpError } from './http.js'

export interface AuthUser { id: string; email: string | undefined }

/** Supabase mode is on when the server knows the project URL; otherwise the shared access code gates the API. */
export const supabaseUrl = () => process.env.SUPABASE_URL?.replace(/\/$/, '') || null
export const authMode = (): 'supabase' | 'accessCode' => (supabaseUrl() ? 'supabase' : 'accessCode')

let jwks: JWTVerifyGetKey | undefined
const remoteJwks = (): JWTVerifyGetKey => (jwks ??= createRemoteJWKSet(new URL(`${supabaseUrl()}/auth/v1/.well-known/jwks.json`)))

/** Verifies a Supabase access token (asymmetric signing keys, served at the project's JWKS endpoint). */
export async function verifySupabaseToken(token: string, getKey: JWTVerifyGetKey = remoteJwks(), issuer = `${supabaseUrl()}/auth/v1`): Promise<AuthUser> {
  const { payload } = await jwtVerify(token, getKey, { issuer, audience: 'authenticated' })
  if (!payload.sub) throw new Error('token has no subject')
  return { id: payload.sub, email: typeof payload.email === 'string' ? payload.email : undefined }
}

/** Accepts either a bearer token (Supabase mode) or the access code; used for the Blob upload token too, where the value travels as clientPayload. */
export async function authorizeCredential(value: string | null | undefined): Promise<AuthUser | null> {
  if (authMode() === 'accessCode') { checkAccessCode(value); return null }
  if (!value) throw new HttpError(401, '请先登录')
  try { return await verifySupabaseToken(value) } catch { throw new HttpError(401, '登录已过期，请重新登录') }
}

export function credentialFrom(request: Request): string | null {
  const auth = request.headers.get('authorization') ?? ''
  if (auth.toLowerCase().startsWith('bearer ')) return auth.slice(7).trim()
  return authMode() === 'supabase' ? null : request.headers.get('x-access-code')
}

export const requireUser = (request: Request) => authorizeCredential(credentialFrom(request))
