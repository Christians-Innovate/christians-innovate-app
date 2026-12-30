import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { ImportGraph } from './import-graph'

export interface PageInfo {
  label: string
  /** Storybook id of the matching screen. */
  story?: string
}

interface ComponentMapProps {
  graph: ImportGraph
  pageInfo: Record<string, PageInfo>
  /** A small live example of each component, by component name. */
  previews: Record<string, ReactNode>
  /** Path of the page or component to start on. Leave out to start with everything. */
  initialSelection?: string
}

interface Line {
  from: string
  to: string
  path: string
  end: [number, number]
}

const componentName = (path: string) => {
  const file = path.split('/').pop()!.replace('.tsx', '')
  return file.replace(/(^|-)(\w)/g, (_, __, letter: string) => letter.toUpperCase())
}

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

/** Pages on the left, the components they use to the right, and a line for every connection. */
const ComponentMap = ({ graph, pageInfo, previews, initialSelection }: ComponentMapProps) => {
  const [selected, setSelected] = useState<string | undefined>(initialSelection)
  const [hovered, setHovered] = useState<string>()
  const [lines, setLines] = useState<Line[]>([])
  const mapRef = useRef<HTMLDivElement>(null)

  const uses: Record<string, string[]> = { ...graph.pages, ...graph.components }
  const labelOf = (path: string) =>
    path in graph.pages ? (pageInfo[path]?.label ?? path.replace(/^app\/|\/?page\.tsx$/g, '')) : componentName(path)

  const below = (path: string): string[] => uses[path].flatMap((child) => [child, ...below(child)])
  const above = (path: string): string[] =>
    Object.keys(uses).flatMap((parent) => (uses[parent].includes(path) ? [parent, ...above(parent)] : []))
  const related = (path: string) => new Set([path, ...below(path), ...above(path)])

  const known = Object.keys(pageInfo)
  const rank = (path: string) => (known.includes(path) ? known.indexOf(path) : known.length)
  const pages = Object.keys(graph.pages).sort((a, b) => rank(a) - rank(b))
  const connectedPages = pages.filter((path) => graph.pages[path].length > 0)
  const otherPages = pages.filter((path) => graph.pages[path].length === 0)
  const inUse = new Set(connectedPages.flatMap(below))
  const shown = selected ? related(selected) : new Set([...connectedPages, ...inUse])
  const lit = hovered && shown.has(hovered) ? related(hovered) : shown

  // Components with others inside them sit to the left of what they contain
  const depth = (path: string): number => Math.max(0, ...uses[path].map((child) => depth(child) + 1))
  const columns = Array.from({ length: Math.max(...Array.from(inUse, depth)) + 1 }, (_, level) =>
    Array.from(inUse).filter((path) => shown.has(path) && depth(path) === level).sort(),
  ).reverse()

  const shownKey = Array.from(shown).sort().join()
  useLayoutEffect(() => {
    const map = mapRef.current
    if (!map) return
    const paths = new Set(shownKey.split(','))
    const connections: Record<string, string[]> = { ...graph.pages, ...graph.components }
    const draw = () => {
      const origin = map.getBoundingClientRect()
      const boxes = new Map(
        Array.from(map.querySelectorAll<HTMLElement>('[data-node]'), (node) => [
          node.dataset.node!,
          node.getBoundingClientRect(),
        ]),
      )
      setLines(
        Array.from(paths).flatMap((from) =>
          connections[from].flatMap((to) => {
            const start = boxes.get(from)
            const end = boxes.get(to)
            if (!start || !end || !paths.has(to)) return []
            const x1 = start.right - origin.left
            const y1 = start.top + Math.min(start.height / 2, 24) - origin.top
            const x2 = end.left - origin.left
            const y2 = end.top + Math.min(end.height / 2, 24) - origin.top
            const bend = Math.min(72, (x2 - x1) / 2)
            return [{ from, to, path: `M${x1} ${y1}C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`, end: [x2, y2] as [number, number] }]
          }),
        ),
      )
    }
    const observer = new ResizeObserver(draw)
    observer.observe(map)
    map.querySelectorAll('[data-node]').forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [graph, shownKey])

  const hoverProps = (path: string) => ({
    onMouseEnter: () => setHovered(path),
    onMouseLeave: () => setHovered(undefined),
  })
  const story = selected && pageInfo[selected]?.story

  return (
    <div className="p-6 sm:p-10">
      <h1 className="font-title text-5xl font-extrabold tracking-tighter">
        {selected ? labelOf(selected) : 'How it all connects'}
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-ink-muted">
        {selected
          ? 'Every line means "uses". Choose another page or component to follow its connections.'
          : 'Every line means "uses". Point at something to trace it, or choose it to see its live parts.'}
      </p>
      <div className="mt-4 flex min-h-11 flex-wrap items-center gap-x-6 gap-y-2 font-semibold text-accent">
        {selected && (
          <button type="button" onClick={() => setSelected(undefined)} className={`underline underline-offset-4 ${focusRing}`}>
            Show everything
          </button>
        )}
        {story && (
          <a href={`./?path=/story/${story}`} target="_top" className={`underline underline-offset-4 ${focusRing}`}>
            Open this screen
          </a>
        )}
      </div>

      <div className="mt-6 overflow-x-auto pb-4">
        <div ref={mapRef} className="relative flex min-w-[60rem] max-w-7xl items-start justify-between gap-24">
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
            {lines
              .map((line) => ({ ...line, isLit: lit.has(line.from) && lit.has(line.to) }))
              .sort((a, b) => Number(a.isLit) - Number(b.isLit))
              .map(({ from, to, path, end, isLit }) => (
                <g key={`${from} ${to}`} className={isLit && (selected || hovered) ? 'text-accent' : 'text-rule-strong opacity-40'}>
                  <path d={path} fill="none" stroke="currentColor" strokeWidth={isLit && (selected || hovered) ? 2 : 1} />
                  <circle cx={end[0]} cy={end[1]} r={4} fill="currentColor" />
                </g>
              ))}
          </svg>

          <section aria-labelledby="map-pages" className="relative w-52 shrink-0">
            <h2 id="map-pages" className="mb-3 text-xl font-bold">
              Pages
            </h2>
            <ul className="space-y-1.5">
              {connectedPages.map((path) => (
                <li key={path}>
                  <button
                    type="button"
                    data-node={path}
                    aria-pressed={selected === path}
                    onClick={() => setSelected(path)}
                    {...hoverProps(path)}
                    className={`min-h-10 w-full rounded-control px-4 py-1.5 text-left font-semibold ${focusRing} ${
                      selected === path
                        ? 'bg-accent text-white'
                        : shown.has(path) && lit.has(path)
                          ? 'bg-surface'
                          : 'text-ink-muted hover:bg-surface'
                    }`}
                  >
                    {labelOf(path)}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {columns.map((paths, index) => (
            <section key={index} aria-labelledby={`map-column-${index}`} className={`relative min-w-0 ${selected ? 'flex-1' : 'w-60'}`}>
              <h2 id={`map-column-${index}`} className="mb-3 text-xl font-bold">
                {index === columns.length - 1 ? 'Basic components' : 'Combined components'}
              </h2>
              {paths.length === 0 && <p className="text-ink-muted">None here</p>}
              <ul className={selected ? 'space-y-4' : 'space-y-1.5'}>
                {paths.map((path) => {
                  const name = componentName(path)
                  return (
                    <li
                      key={path}
                      data-node={path}
                      {...hoverProps(path)}
                      className={`relative bg-surface ${selected ? 'rounded-[20px] p-4' : 'rounded-control'} ${
                        selected === path ? 'outline-3 -outline-offset-3 outline-accent' : ''
                      }`}
                    >
                      <button
                        type="button"
                        aria-pressed={selected === path}
                        onClick={() => setSelected(path)}
                        className={`text-left font-semibold after:absolute after:inset-0 ${focusRing} ${
                          selected ? '' : 'min-h-10 w-full px-4'
                        } ${lit.has(path) ? '' : 'text-ink-muted'}`}
                      >
                        {name}
                      </button>
                      {selected && uses[path].length > 0 && (
                        <p className="text-sm text-ink-muted">Contains {uses[path].map(componentName).join(', ')}</p>
                      )}
                      {selected && previews[name] && (
                        <div inert className="mt-3 max-h-44 overflow-hidden">
                          <div style={{ zoom: 0.6 }}>{previews[name]}</div>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>

      {!selected && otherPages.length > 0 && (
        <section aria-labelledby="map-other" className="mt-10 rounded-panel bg-surface p-6 sm:p-8">
          <h2 id="map-other" className="text-2xl font-bold tracking-tight">
            Not connected yet
          </h2>
          <p className="mt-1 text-ink-muted">These pages have the new look but still use their own buttons and fields.</p>
          <ul className="mt-4 columns-2 gap-8 lg:columns-3">
            {otherPages.map((path) => (
              <li key={path} className="py-1">
                {labelOf(path)}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

export default ComponentMap
