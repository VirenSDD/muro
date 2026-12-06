module.exports = {
  forbidden: [
    {
      name: "domain-is-pure",
      severity: "error",
      from: { path: "^src/modules/[^/]+/domain" },
      to: { path: "^src/modules/[^/]+/(application|infrastructure)|^src/(app|ui|composition)|node_modules" },
    },
    {
      name: "application-depends-only-on-domain",
      severity: "error",
      from: { path: "^src/modules/[^/]+/application" },
      to: { path: "^src/modules/[^/]+/infrastructure|^src/(app|ui|composition)|node_modules" },
    },
    {
      name: "ui-knows-no-infrastructure",
      severity: "error",
      from: { path: "^src/ui" },
      to: { path: "^src/modules/[^/]+/(infrastructure|domain)|^src/modules/[^/]+/application/(?!views/)|^src/composition|^src/app" },
    },
    {
      name: "app-goes-through-composition",
      severity: "error",
      from: { path: "^src/app" },
      to: { path: "^src/modules/[^/]+/infrastructure" },
    },
    {
      name: "no-circular",
      severity: "error",
      from: {},
      to: { circular: true, viaOnly: { dependencyTypesNot: ["type-only"] } },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    exclude: { path: "\\.test\\.ts$" },
    tsConfig: { fileName: "tsconfig.json" },
    tsPreCompilationDeps: true,
  },
};
