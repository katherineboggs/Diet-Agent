export function buildDoorDashSearchUrl(query: string): string {
  return `https://www.doordash.com/search/store/${encodeURIComponent(query)}/`;
}
