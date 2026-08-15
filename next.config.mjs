// Build normal: Next.js estándar, es lo que Vercel importa sin ningún ajuste.
// Build con PAGES=1: export estático con basePath, para servirlo en GitHub Pages.
const pages = process.env.PAGES === '1'
const repo = '/fuente-unica-agentes-entradas'

/** @type {import('next').NextConfig} */
const nextConfig = pages
  ? {
      output: 'export',
      trailingSlash: true,
      basePath: repo,
      assetPrefix: repo,
      images: { unoptimized: true },
      env: { BASE: repo },
    }
  : {
      env: { BASE: '' },
    }

export default nextConfig
