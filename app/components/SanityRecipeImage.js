'use client'

import Image from 'next/image'
import { sanityRecipeImageLoader } from '@/sanity/lib/recipe-image-loader.mjs'

// Keep the Next.js sizing and loading behavior, but let Sanity resize its own images.
export default function SanityRecipeImage({ alt, ...props }) {
  return <Image {...props} alt={alt} loader={sanityRecipeImageLoader} />
}
