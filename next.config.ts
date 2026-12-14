const withSerwistInit = require("@serwist/next").default;

const isDev = process.env.NODE_ENV === "development";

const config = {
  reactStrictMode: !isDev,
  trailingSlash: false,
  allowedDevOrigins: ['100.112.217.28'],
  devIndicators: false,
  images: {
    unoptimized: isDev,
  },
  typescript: {
    ignoreBuildErrors: isDev,
  },
};

if (isDev) {
  module.exports = config;
} else {
  const withSerwist = withSerwistInit({
    register: false,
    reloadOnOnline: false,
    swSrc: "src/app/sw.ts",
    swDest: "public/sw.js",
    exclude: [
      /.*/,
    ],
  });

  module.exports = withSerwist({
    ...config,
    async headers() {
      return [{
        source: "/sw.js",
        headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }],
      }];
    },
    webpack(config, { buildId, webpack }) {
      config.plugins.push(new webpack.DefinePlugin({
        "process.env.SRMAPI_BUILD_ID": JSON.stringify(buildId),
      }));
      return config;
    },
  } satisfies import("next").NextConfig);
}