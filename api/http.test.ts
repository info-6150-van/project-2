import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { accessCodeRequired, checkAccessCode, handle, HttpError, readJson } from './_lib/http'

let envBefore: NodeJS.ProcessEnv

beforeEach(() => {
  envBefore = { ...process.env }
  delete process.env.DRAFT_ACCESS_CODE
  delete process.env.VERCEL_ENV
})

afterEach(() => {
  for (const key of Object.keys(process.env)) if (!(key in envBefore)) delete process.env[key]
  Object.assign(process.env, envBefore)
})

function thrown(fn: () => unknown): unknown {
  try { fn() } catch (e) { return e }
  return undefined
}

async function rejection(promise: Promise<unknown>): Promise<unknown> {
  try { await promise } catch (e) { return e }
  return undefined
}

function expectHttpError(error: unknown, status: number): void {
  expect(error).toBeInstanceOf(HttpError)
  expect((error as HttpError).status).toBe(status)
}

describe('checkAccessCode', () => {
  it('lets every request through when no code is configured and this is not production', () => {
    expect(() => checkAccessCode(undefined)).not.toThrow()
    expect(() => checkAccessCode(null)).not.toThrow()
    expect(() => checkAccessCode('anything')).not.toThrow()
  })

  it('also lets requests through on a preview deployment without a code', () => {
    process.env.VERCEL_ENV = 'preview'
    expect(() => checkAccessCode(undefined)).not.toThrow()
  })

  it('answers 503 in production when no code is configured, whatever the caller sends', () => {
    process.env.VERCEL_ENV = 'production'
    expectHttpError(thrown(() => checkAccessCode(undefined)), 503)
    expectHttpError(thrown(() => checkAccessCode('abc')), 503)
  })

  it('answers 401 for a wrong, missing or different-length code', () => {
    process.env.DRAFT_ACCESS_CODE = 'abc'
    expectHttpError(thrown(() => checkAccessCode('abd')), 401)
    expectHttpError(thrown(() => checkAccessCode('ab')), 401)
    expectHttpError(thrown(() => checkAccessCode('abcd')), 401)
    expectHttpError(thrown(() => checkAccessCode('')), 401)
    expectHttpError(thrown(() => checkAccessCode(null)), 401)
    expectHttpError(thrown(() => checkAccessCode(undefined)), 401)
  })

  it('accepts the right code', () => {
    process.env.DRAFT_ACCESS_CODE = 'abc'
    expect(() => checkAccessCode('abc')).not.toThrow()
  })

  it('accepts the right code in production too', () => {
    process.env.DRAFT_ACCESS_CODE = 'abc'
    process.env.VERCEL_ENV = 'production'
    expect(() => checkAccessCode('abc')).not.toThrow()
    expectHttpError(thrown(() => checkAccessCode('nope')), 401)
  })

  it('accessCodeRequired follows the configuration', () => {
    expect(accessCodeRequired()).toBe(false)
    process.env.DRAFT_ACCESS_CODE = 'abc'
    expect(accessCodeRequired()).toBe(true)
  })
})

describe('readJson', () => {
  const post = (body: string, headers?: Record<string, string>) => new Request('http://x', { method: 'POST', body, headers })

  it('parses a JSON body', async () => {
    await expect(readJson(post('{"a":1}'), 100)).resolves.toEqual({ a: 1 })
  })

  it('rejects a body over the limit with 413', async () => {
    const body = JSON.stringify({ pad: 'x'.repeat(200) })
    expectHttpError(await rejection(readJson(post(body), 100)), 413)
  })

  it('accepts a body exactly at the limit', async () => {
    const body = JSON.stringify({ pad: 'x'.repeat(10) })
    await expect(readJson(post(body), body.length)).resolves.toEqual({ pad: 'xxxxxxxxxx' })
  })

  it('rejects a declared content-length over the limit with 413 even when the body itself is small', async () => {
    expectHttpError(await rejection(readJson(post('{}', { 'content-length': '5000' }), 100)), 413)
  })

  it('rejects malformed JSON with 400', async () => {
    expectHttpError(await rejection(readJson(post('{not json'), 100)), 400)
  })

  it('rejects an empty body with 400', async () => {
    expectHttpError(await rejection(readJson(post(''), 100)), 400)
  })
})

describe('handle', () => {
  it('turns an HttpError into its status and a JSON error body', async () => {
    const handler = handle(async () => { throw new HttpError(418, '短而粗', '详情') })
    const res = await handler(new Request('http://x', { method: 'POST' }))
    expect(res.status).toBe(418)
    expect(res.headers.get('content-type')).toContain('application/json')
    await expect(res.json()).resolves.toEqual({ error: '短而粗', detail: '详情' })
  })

  it('passes a normal response through', async () => {
    const handler = handle(async () => new Response('ok', { status: 201 }))
    const res = await handler(new Request('http://x'))
    expect(res.status).toBe(201)
    await expect(res.text()).resolves.toBe('ok')
  })
})
