// HTTP calls for the API Keys settings page. Each function makes one request
// and returns its data; callers own loading state and error display.
// API keys are scoped to the user's active workspace (session organization).

import * as siteConfig from '@/site-config/site.json'
import { useGetToken } from '@/composables/useGetToken'
import { useSendXhr } from '@/mixins/request/request_composable'

async function buildApiUrl(pathWithoutQuery) {
  const token = await useGetToken()
  const separator = pathWithoutQuery.includes('?') ? '&' : '?'
  return `${siteConfig.apiUrl}${pathWithoutQuery}${separator}api_key=${token}`
}

/**
 * Makes the given workspace the user's active one.
 * @param {string} organizationId
 * @returns {Promise<object>} the updated user profile
 */
export async function switchActiveOrganization(organizationId) {
  // Node IDs (N:organization:<uuid>) are sent raw, as before the service
  // refactor: ':' is valid in a query string, and the encoded form (%3A)
  // got a 404 from api.pennsieve.net
  const url = await buildApiUrl(`/session/switch-organization?organization_id=${organizationId}`)
  return useSendXhr(url, { method: 'PUT' })
}

/**
 * Lists the API keys for the active workspace.
 * @returns {Promise<Array<{ key: string, name: string }>>}
 */
export async function fetchApiKeys() {
  const url = await buildApiUrl('/token')
  const fetchedKeys = await useSendXhr(url)
  return Array.isArray(fetchedKeys) ? fetchedKeys : []
}

/**
 * Creates an API key in the active workspace.
 * The response is the only time the secret is returned.
 * @param {string} keyName
 * @returns {Promise<{ key: string, name: string, secret: string }>}
 */
export async function createApiKey(keyName) {
  const url = await buildApiUrl('/token')
  return useSendXhr(url, {
    method: 'POST',
    body: { name: keyName }
  })
}

/**
 * Deletes an API key.
 * @param {string} apiKeyValue - the key's `key` field
 */
export async function deleteApiKey(apiKeyValue) {
  const url = await buildApiUrl(`/token/${encodeURIComponent(apiKeyValue)}`)
  return useSendXhr(url, { method: 'DELETE' })
}
