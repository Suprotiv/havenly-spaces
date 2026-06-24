const { FlatCompat } = require("@eslint/eslintrc");
const compat = new FlatCompat({
  baseDirectory: __dirname,
});

module.exports = [
  { ignores: [".next/**", "dist/**", "node_modules/**", "next-env.d.ts", "eslint.config.js", "tailwind.config.ts"] },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
];
