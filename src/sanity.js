import { createClient } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'

export const client = createClient({
  projectId: '7f8ual58', // Replace with your actual projectId
  dataset: 'production',               // Replace with your dataset if different
  // false = always read the live API, so a change published in Sanity shows up
  // on the next page load (the CDN can serve a cached copy for a while).
  useCdn: false,
  apiVersion: '2024-01-01',           // Use current date or ISO format
})

// Helper function to build image URLs from Sanity image objects
const builder = imageUrlBuilder(client)

/**
 * @param {any} source
 */
export function urlFor(source) {
  return builder.image(source)
}