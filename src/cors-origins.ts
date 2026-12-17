export function parseCorsOrigins(value?: string): string[] {
  if (!value?.trim()) {
    return []
  }

  return value.split(',').map(entry => {
    const origin = entry.trim()
    let url: URL

    try {
      url = new URL(origin)
    } catch {
      throw new Error(`Invalid CORS_ALLOWED_ORIGINS entry: ${origin}`)
    }

    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.origin !== origin ||
      url.hostname.includes('*')
    ) {
      throw new Error(`Invalid CORS_ALLOWED_ORIGINS entry: ${origin}`)
    }

    return origin
  })
}
