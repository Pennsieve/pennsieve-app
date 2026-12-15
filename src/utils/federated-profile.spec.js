import { describe, it, expect } from 'vitest'
import { hasPlaceholderEmail, hasPlaceholderName, needsFederatedSetup } from './federated-profile'

const complete = {
  id: 'N:user:1',
  email: 'ada@upenn.edu',
  firstName: 'Ada',
  lastName: 'Lovelace',
}

describe('hasPlaceholderEmail', () => {
  it('flags the placeholder domain, in any case', () => {
    expect(hasPlaceholderEmail({ email: '0000-0001@pennsieve-nonexistent.email' })).toBe(true)
    expect(hasPlaceholderEmail({ email: 'X@Pennsieve-Nonexistent.Email' })).toBe(true)
  })

  it('flags a missing email', () => {
    expect(hasPlaceholderEmail({ email: '' })).toBe(true)
    expect(hasPlaceholderEmail({})).toBe(true)
  })

  it('accepts a real email', () => {
    expect(hasPlaceholderEmail(complete)).toBe(false)
  })
})

describe('hasPlaceholderName', () => {
  it('flags "orcid login" however it is split', () => {
    expect(hasPlaceholderName({ firstName: 'orcid', lastName: 'login' })).toBe(true)
    expect(hasPlaceholderName({ firstName: 'ORCID', lastName: '' })).toBe(true)
    expect(hasPlaceholderName({ firstName: 'orcid login' })).toBe(true)
  })

  it('flags a missing name', () => {
    expect(hasPlaceholderName({})).toBe(true)
  })

  it('accepts a real name, even one containing "orcid"', () => {
    expect(hasPlaceholderName(complete)).toBe(false)
    expect(hasPlaceholderName({ firstName: 'Orcid', lastName: 'Smith' })).toBe(false)
  })
})

describe('needsFederatedSetup', () => {
  it('is false for a complete profile', () => {
    expect(needsFederatedSetup(complete)).toBe(false)
  })

  it('is true when the name is a placeholder', () => {
    expect(needsFederatedSetup({ ...complete, firstName: 'orcid', lastName: 'login' })).toBe(true)
  })

  it('does not require a real email once the name is set', () => {
    expect(needsFederatedSetup({ ...complete, email: 'x@pennsieve-nonexistent.email' })).toBe(false)
  })

  it('is false before the profile has loaded', () => {
    expect(needsFederatedSetup({})).toBe(false)
    expect(needsFederatedSetup(undefined)).toBe(false)
  })
})
