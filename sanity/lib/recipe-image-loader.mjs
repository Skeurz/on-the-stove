export function sanityRecipeImageLoader({ src, width, quality }) {
  const url = new URL(src)
  const originalWidth = Number(url.searchParams.get('w'))
  const originalHeight = Number(url.searchParams.get('h'))

  // The Sanity builder already supplies the crop rectangle. Preserve it and its
  // aspect ratio when resizing, including the square sidebar and 4:3 prep photos.
  url.searchParams.set('w', String(width))
  if (originalWidth > 0 && originalHeight > 0) {
    url.searchParams.set('h', String(Math.max(1, Math.round(width * originalHeight / originalWidth))))
  }
  url.searchParams.set('auto', 'format')
  url.searchParams.set('q', String(quality ?? 75))
  return url.href
}
