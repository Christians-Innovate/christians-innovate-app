import { buildImportGraph } from './import-graph'

const sources = {
  'app/page.tsx': "import { Feed } from './feed'\nimport type { Kind } from '@/components/Card/Card'",
  'app/feed.tsx': "import Post from '@/components/Post/Post'\nimport { useState } from 'react'",
  'app/day/[id]/page.tsx': "import {\n  Feed,\n} from '../../feed'",
  'app/login/page.tsx': '',
  'components/Post/Post.tsx': "import Avatar from '../Avatar/Avatar'",
  'components/Avatar/Avatar.tsx': '',
  'components/Card/Card.tsx': '',
}

describe('buildImportGraph', () => {
  const graph = buildImportGraph(sources)

  it("finds shared components through a page's own files", () => {
    expect(graph.pages['app/page.tsx']).toEqual(['components/Post/Post.tsx'])
    expect(graph.pages['app/day/[id]/page.tsx']).toEqual(['components/Post/Post.tsx'])
  })

  it('lists a page that uses none', () => {
    expect(graph.pages['app/login/page.tsx']).toEqual([])
  })

  it('links components to the components inside them', () => {
    expect(graph.components['components/Post/Post.tsx']).toEqual(['components/Avatar/Avatar.tsx'])
  })
})
