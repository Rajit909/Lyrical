
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
  webpack: (config, { isServer }) => {
    // This is to fix a build error for 'jsmediatags'
    // It attempts to import a module ('react-native-fs') that is not available in the web environment.
    // By setting it to `false` in the fallback configuration, we tell Webpack to treat it as an empty module on the client-side.
    if (!isServer) {
        config.resolve.fallback = {
            ...config.resolve.fallback,
            'fs': false,
            'react-native-fs': false,
        };
    }
    return config;
  },
};

export default nextConfig;
