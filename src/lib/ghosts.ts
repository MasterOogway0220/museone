/** The two studio cursors. Scenes claim them with a target and a line; unclaimed ones drift. */
export type GhostId = 'design' | 'code'
export type Point = { x: number; y: number }
type Claim = { at?: () => Point; say?: string }

const claims: Record<GhostId, Map<string, Claim>> = { design: new Map(), code: new Map() }

/** `owner` identifies the scene, so leaving one never drops another scene's claim. */
export function claimGhost(id: GhostId, owner: string, claim: Claim | null) {
  claims[id].delete(owner)
  if (claim) claims[id].set(owner, claim)
}

export function currentClaim(id: GhostId): Claim | undefined {
  return [...claims[id].values()].at(-1)
}
