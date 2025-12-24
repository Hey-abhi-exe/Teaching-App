import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/student/', '/tutor/', '/session/'],
    },
    sitemap: 'https://mentora.com/sitemap.xml',
  }
}

