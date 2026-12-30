/** @jest-environment node */
import { readdirSync, readFileSync } from 'fs'
import { dirname, join, relative } from 'path'

const root = join(__dirname, '..')

function files(folder: string): string[] {
  return readdirSync(join(root, folder), { withFileTypes: true }).flatMap((entry) => {
    const path = `${folder}/${entry.name}`
    return entry.isDirectory() ? files(path) : [path]
  })
}

const sources = [...files('app'), ...files('components'), ...files('utils')]
  .filter((path) => /\.tsx?$/.test(path) && !/\.(test|stories)\.tsx?$/.test(path))
  .map((path) => ({ path, text: readFileSync(join(root, path), 'utf8') }))

const toRoute = (path: string) => '/' + relative('app', dirname(path))
const pages = sources.filter(({ path }) => /^app\/(.*\/)?page\.tsx$/.test(path)).map(({ path }) => path)
const routes = [...pages, ...sources.filter(({ path }) => /\/route\.ts$/.test(path)).map(({ path }) => path)].map(toRoute)

/** Every in-app address written in the code as a link, a redirect, a menu entry or part of an email. */
const links = sources.flatMap(({ path, text }) => {
  const patterns = [
    /(?:href|action)=\{?["'`](\/[^"'`]*)["'`]/g,
    /\bhref: ["'`](\/[^"'`]*)["'`]/g,
    /(?:redirect|redirectTo|push|replace|new URL|fetch)\(\s*["'`](\/[^"'`]*)["'`]/g,
    /\? ["'`](\/[a-z][^"'`]*)["'`] : ["'`]\/[a-z][^"'`]*["'`]/g,
    /\? ["'`]\/[a-z][^"'`]*["'`] : ["'`](\/[a-z][^"'`]*)["'`]/g,
    /\$\{(?:siteUrl|baseUrl|appUrl|SITE_URL|process\.env\.NEXT_PUBLIC_SITE_URL)\}(\/[^"'`\s<]*)/g,
  ]
  return patterns.flatMap((pattern) => [...text.matchAll(pattern)].map((match) => ({ path, to: match[1] })))
})

function matches(route: string, link: string) {
  const address = link.replace(/\$\{[^}]*\}/g, 'x').split(/[?#]/)[0].replace(/(.)\/$/, '$1')
  return new RegExp(`^${route.replace(/\[[^\]]+\]/g, '[^/]+')}$`).test(address)
}

it.each(pages.filter((page) => toRoute(page) !== '/'))('%s can be reached from another screen or an email', (page) => {
  const from = links.filter((link) => link.path !== page && matches(toRoute(page), link.to))
  expect(from).not.toHaveLength(0)
})

it('has no link to a screen that does not exist', () => {
  const broken = links.filter(({ to }) => !/\.\w{2,11}$/.test(to) && !routes.some((route) => matches(route, to)))
  expect(broken).toEqual([])
})
