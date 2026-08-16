export interface ResolvedTilFilter {
  tag: string;
  normalizeUrl: boolean;
}

export function resolveTilFilter(
  requestedTag: string | null,
  validTags: string[],
): ResolvedTilFilter {
  if (requestedTag === null) return { tag: 'all', normalizeUrl: false };
  if (validTags.includes(requestedTag)) return { tag: requestedTag, normalizeUrl: false };
  return { tag: 'all', normalizeUrl: true };
}
