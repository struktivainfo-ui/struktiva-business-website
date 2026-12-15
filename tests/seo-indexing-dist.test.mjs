import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'parse5'

const paths = [...readFileSync('public/sitemap.xml', 'utf8').matchAll(/<loc>https:\/\/struktiva\.de([^<]*)<\/loc>/g)].map(m => m[1] || '/')
const attr = (node, key) => node.attrs?.find(a => a.name === key)?.value
const text = node => node.value || (node.childNodes || []).map(text).join('')
const nodes = node => [node, ...(node.childNodes || []).flatMap(nodes)]
const titles = new Set()
const descriptions = new Set()
for (const path of paths) {
  test('Indexierbares HTML ' + path, () => {
    const html = readFileSync(join('dist', path.slice(1), 'index.html'), 'utf8')
    const all = nodes(parse(html))
    const find = (tag, key, value) => all.filter(n => n.tagName === tag && attr(n, key) === value)
    const canonical = find('link', 'rel', 'canonical')
    assert.equal(canonical.length, 1)
    assert.equal(attr(canonical[0], 'href'), 'https://struktiva.de' + path)
    assert.match(attr(find('meta', 'name', 'robots')[0], 'content'), /index/i)
    const title = text(all.find(n => n.tagName === 'title'))
    const description = attr(find('meta', 'name', 'description')[0], 'content')
    assert.ok(title && description)
    assert.ok(!titles.has(title), 'Doppelter Titel')
    assert.ok(!descriptions.has(description), 'Doppelte Beschreibung')
    titles.add(title)
    descriptions.add(description)
    assert.equal(all.filter(n => n.tagName === 'h1').length, 1)
    for (const script of find('script', 'type', 'application/ld+json')) JSON.parse(text(script))
    for (const link of all.filter(n => n.tagName === 'a')) {
      assert.doesNotMatch(attr(link, 'href') || '', /^\/(?!\/).*\/index\.html(?:[?#]|$)/)
    }
  })
}
