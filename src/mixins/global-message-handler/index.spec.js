import { describe, it, expect, vi } from 'vitest'

vi.mock('@/composables/useGetToken', () => ({
  useGetToken: () => Promise.resolve('token'),
}))

import GlobalMessageHandler from './index'

function finalize(event) {
  const context = {
    getORCIDApiUrl: 'https://api.test/user/orcid',
    profile: { id: 'N:user:1' },
    sendXhr: vi.fn(() => Promise.resolve({ orcid: '0000-0001' })),
    updateProfile: vi.fn(),
    handleXhrError: vi.fn(),
  }
  GlobalMessageHandler.methods.finalizeOrcidIntegration.call(context, event)
  return context
}

describe('finalizeOrcidIntegration', () => {
  it('sends the code with its source and saves the ORCID on the profile', async () => {
    const context = finalize({ oauthCode: 'abc123' })
    await vi.waitFor(() => expect(context.updateProfile).toHaveBeenCalled())

    expect(context.sendXhr.mock.calls[0][1].body).toEqual({
      authorizationCode: { source: 'orcid-redirect-response', code: 'abc123' },
    })
    expect(context.updateProfile).toHaveBeenCalledWith({
      id: 'N:user:1',
      orcid: { orcid: '0000-0001' },
    })
    expect(context.handleXhrError).not.toHaveBeenCalled()
  })

  it('does nothing without a code', () => {
    expect(finalize({}).sendXhr).not.toHaveBeenCalled()
  })
})
