/** Detects the auto-generated fallback username created by handle_new_user() for OAuth logins. */
export function isFallbackUsername(username: string): boolean {
  return /^user_[0-9a-f]{8}$/i.test(username)
}
