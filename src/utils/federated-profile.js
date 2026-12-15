// An ORCID sign-up is created before Pennsieve knows who the person is: the
// backend gives it an email on this domain and an "orcid login" name. Both are
// placeholders until the user finishes SetupFederatedLogin.
export const PLACEHOLDER_EMAIL_DOMAIN = 'pennsieve-nonexistent.email'

const PLACEHOLDER_NAMES = ['orcid', 'orcid login']

export function hasPlaceholderEmail(profile) {
  const email = (profile?.email || '').trim().toLowerCase()
  return !email || email.endsWith(`@${PLACEHOLDER_EMAIL_DOMAIN}`)
}

// The placeholder has been seen both as "orcid" / "login" and as "orcid" with
// no last name, so this compares the full name.
export function hasPlaceholderName(profile) {
  const fullName = `${profile?.firstName || ''} ${profile?.lastName || ''}`
    .trim()
    .toLowerCase()
  return !fullName || PLACEHOLDER_NAMES.includes(fullName)
}

// Only the name is required. The email can stay a placeholder: when it belongs
// to an existing account, the accounts can't be linked here yet, and requiring
// it would lock that person out of their ORCID account.
export function needsFederatedSetup(profile) {
  if (!profile?.id) return false
  return hasPlaceholderName(profile)
}
