/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
    ],
  },
  // Necesario para "Quitar fondo": el minificador rápido de Next no puede leer onnxruntime-web
  swcMinify: false,
};

module.exports = nextConfig;
