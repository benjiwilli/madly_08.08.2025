module.exports = {
  presets: [
    ["@babel/preset-env", { targets: { node: "current" }, modules: false }],
    "@babel/preset-typescript",
    ["@babel/preset-react", { runtime: "automatic" }]
  ],
  plugins: [
    ["@babel/plugin-transform-runtime", { helpers: true }],
    "babel-plugin-transform-import-meta"
  ]
};