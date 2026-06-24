export async function shortSha256(input: string): Promise<string> {
  const payload = new TextEncoder().encode(input)
  const digest = await crypto.subtle.digest('SHA-256', payload)
  const bytes = Array.from(new Uint8Array(digest))
  const hex = bytes.map((b) => b.toString(16).padStart(2, '0')).join('')
  return hex.slice(0, 16)
}

export function hashToPositiveInt(input: string): number {
  let hash = 0x811c9dc5
  for (let idx = 0; idx < input.length; idx += 1) {
    hash ^= input.charCodeAt(idx)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}
