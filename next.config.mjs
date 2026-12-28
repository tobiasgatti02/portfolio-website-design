/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Static site built from the lbc-arquitectura project into public/lbcarquitectura.
  outputFileTracingIncludes: { "/lbcarquitectura/[...ruta]": ["./public/lbcarquitectura/404.html"] },
  async rewrites() {
    return { beforeFiles: [{ source: "/lbcarquitectura", destination: "/lbcarquitectura/index.html" }] }
  },
}

export default nextConfig
