import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sanityRecipeImageLoader } from '../sanity/lib/recipe-image-loader.mjs'

const base = 'https://cdn.sanity.io/images/example/production/sample-1600x1200.jpg'

for (const [originalWidth, originalHeight, width, height] of [
  [1200, 675, 640, 360],
  [900, 506, 640, 360],
  [400, 300, 384, 288],
  [400, 200, 640, 320],
  [400, 200, 828, 414],
  [600, 600, 256, 256],
]) {
  test(`keeps crop and resizes ${originalWidth}×${originalHeight} to ${width}×${height}`, () => {
    const result = new URL(sanityRecipeImageLoader({
      src: `${base}?rect=40,80,1200,900&w=${originalWidth}&h=${originalHeight}`,
      width,
    }))
    assert.equal(result.origin + result.pathname, base)
    assert.equal(result.searchParams.get('rect'), '40,80,1200,900')
    assert.equal(result.searchParams.get('w'), String(width))
    assert.equal(result.searchParams.get('h'), String(height))
    assert.equal(result.searchParams.get('auto'), 'format')
    assert.equal(result.searchParams.get('q'), '75')
  })
}

test('does not invent a height and honors explicit quality', () => {
  const { searchParams } = new URL(sanityRecipeImageLoader({ src: base, width: 384, quality: 85 }))
  assert.equal(searchParams.get('h'), null)
  assert.equal(searchParams.get('q'), '85')
})
