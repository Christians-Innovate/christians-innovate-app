/** Source text by path from the repo root, e.g. `components/Post/Post.tsx`. */
export type Sources = Record<string, string>

export interface ImportGraph {
  /** Each page, with the shared components its own code uses. */
  pages: Record<string, string[]>
  /** Each shared component, with the shared components inside it. */
  components: Record<string, string[]>
}

const isComponent = (path: string) => path.startsWith('components/')
const isPage = (path: string) => /^app\/(.*\/)?page\.tsx$/.test(path) || path === 'app/layout.tsx'

function resolveImport(from: string, specifier: string, sources: Sources): string | undefined {
  let base: string
  if (specifier.startsWith('@/')) base = specifier.slice(2)
  else if (specifier.startsWith('.')) base = new URL(specifier, `file:///${from}`).pathname.slice(1)
  else return undefined
  return [`${decodeURIComponent(base)}.tsx`, `${decodeURIComponent(base)}/index.tsx`].find((path) => path in sources)
}

function directImports(path: string, sources: Sources): string[] {
  const statements = sources[path].matchAll(/^import\s+(type\s)?[^'"]*?from\s+['"]([^'"]+)['"]/gm)
  return Array.from(statements).flatMap(([, isType, specifier]) => {
    const target = isType ? undefined : resolveImport(path, specifier, sources)
    return target ? [target] : []
  })
}

/** Follows a page through its own files, stopping at each shared component. */
function componentsUsedBy(page: string, sources: Sources): string[] {
  const found = new Set<string>()
  const seen = new Set([page])
  const queue = [page]
  for (let path = queue.pop(); path; path = queue.pop()) {
    for (const target of directImports(path, sources)) {
      if (isComponent(target)) found.add(target)
      else if (!seen.has(target)) {
        seen.add(target)
        queue.push(target)
      }
    }
  }
  return Array.from(found).sort()
}

export function buildImportGraph(sources: Sources): ImportGraph {
  const paths = Object.keys(sources).sort()
  return {
    pages: Object.fromEntries(paths.filter(isPage).map((path) => [path, componentsUsedBy(path, sources)])),
    components: Object.fromEntries(
      paths.filter(isComponent).map((path) => [path, directImports(path, sources).filter(isComponent)]),
    ),
  }
}
