import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type JWTVerifyGetKey } from 'jose'
import { authMode, authorizeCredential, credentialFrom, verifySupabaseToken } from './_lib/auth'
import { HttpError } from './_lib/http'

const ISSUER = 'https://example.supabase.co/auth/v1'
let privateKey: Awaited<ReturnType<typeof generateKeyPair>>['privateKey']
let getKey: JWTVerifyGetKey

beforeAll(async () => {
  const pair = await generateKeyPair('ES256')
  privateKey = pair.privateKey
  const jwk = await exportJWK(pair.publicKey)
  getKey = createLocalJWKSet({ keys: [{ ...jwk, kid: 'k1', alg: 'ES256', use: 'sig' }] })
})

function token(over: { iss?: string; aud?: string; exp?: string; sub?: string | null } = {}) {
  const jwt = new SignJWT({ email: 'lawyer@firm.cn', role: 'authenticated' }).setProtectedHeader({ alg: 'ES256', kid: 'k1' }).setIssuer(over.iss ?? ISSUER).setAudience(over.aud ?? 'authenticated').setIssuedAt().setExpirationTime(over.exp ?? '1h')
  if (over.sub !== null) jwt.setSubject(over.sub ?? 'user-1')
  return jwt.sign(privateKey)
}

describe('verifySupabaseToken', () => {
  it('accepts a token signed by the project key with the right issuer and audience', async () => {
    expect(await verifySupabaseToken(await token(), getKey, ISSUER)).toEqual({ id: 'user-1', email: 'lawyer@firm.cn' })
  })
  it('rejects the wrong audience, issuer, an expired token and a tampered token', async () => {
    await expect(verifySupabaseToken(await token({ aud: 'anon' }), getKey, ISSUER)).rejects.toThrow()
    await expect(verifySupabaseToken(await token({ iss: 'https://other.supabase.co/auth/v1' }), getKey, ISSUER)).rejects.toThrow()
    await expect(verifySupabaseToken(await token({ exp: '-1s' }), getKey, ISSUER)).rejects.toThrow()
    const [h, p] = (await token()).split('.')
    await expect(verifySupabaseToken(`${h}.${p}.AAAA`, getKey, ISSUER)).rejects.toThrow()
  })
  it('rejects a token without a subject', async () => {
    await expect(verifySupabaseToken(await token({ sub: null }), getKey, ISSUER)).rejects.toThrow()
  })
})

describe('authorizeCredential and credentialFrom', () => {
  let env: NodeJS.ProcessEnv
  beforeEach(() => { env = { ...process.env }; delete process.env.SUPABASE_URL; delete process.env.DRAFT_ACCESS_CODE; delete process.env.VERCEL_ENV })
  afterEach(() => { for (const k of Object.keys(process.env)) if (!(k in env)) delete process.env[k]; Object.assign(process.env, env) })

  it('uses the access code when no Supabase URL is configured', async () => {
    process.env.DRAFT_ACCESS_CODE = 'secret'
    expect(authMode()).toBe('accessCode')
    await expect(authorizeCredential('secret')).resolves.toBeNull()
    await expect(authorizeCredential('wrong')).rejects.toMatchObject({ status: 401 })
  })
  it('requires a bearer token in Supabase mode and answers 401 for a missing or malformed one', async () => {
    process.env.SUPABASE_URL = 'https://example.supabase.co/'
    expect(authMode()).toBe('supabase')
    await expect(authorizeCredential(null)).rejects.toSatisfy((e: unknown) => e instanceof HttpError && e.status === 401)
    await expect(authorizeCredential('not-a-jwt')).rejects.toSatisfy((e: unknown) => e instanceof HttpError && e.status === 401)
  })
  it('ignores the access-code header in Supabase mode so a missing token reads as not signed in', async () => {
    process.env.SUPABASE_URL = 'https://example.supabase.co'
    expect(credentialFrom(new Request('http://x', { headers: { 'x-access-code': 'code' } }))).toBeNull()
    await expect(authorizeCredential(null)).rejects.toMatchObject({ status: 401, message: '请先登录' })
  })
  it('reads a bearer token before the access-code header', () => {
    const bearer = new Request('http://x', { headers: { authorization: 'Bearer abc', 'x-access-code': 'code' } })
    expect(credentialFrom(bearer)).toBe('abc')
    expect(credentialFrom(new Request('http://x', { headers: { 'x-access-code': 'code' } }))).toBe('code')
    expect(credentialFrom(new Request('http://x'))).toBeNull()
  })
})
