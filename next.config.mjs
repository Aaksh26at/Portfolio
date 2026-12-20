/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    const headers = {
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'Strict-Transport-Security': 'max-age=63072000',
    }
    return [{ source: '/:path*', headers: Object.entries(headers).map(([key,value]) => ({key,value})) }]
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  // three.js ships modern ESM; transpiling keeps older bundlers happy.
  transpilePackages: ['three'],
  // TypeScript (strict) is the correctness gate; don't fail prod builds on
  // lint style nits. Run `npm run lint` locally to see them.
  eslint: {
    ignoreDuringBuilds: true,
  },
}

export default nextConfig
