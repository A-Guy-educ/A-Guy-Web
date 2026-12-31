/**
 * Schema.org data for search engines, in the server-rendered HTML.
 *
 * @fileType component
 * @domain seo
 * @ai-summary Renders an object as an escaped application/ld+json script tag
 */

/** `<` escaped so Admin text containing `</script>` can't close the tag. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  )
}
