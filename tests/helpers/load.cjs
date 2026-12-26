// A TypeScript file of the site, ready to use in a test. What it brings in from the site itself is loaded the same way,
// except for what is in `given`: that is used in its place.
const { readFileSync } = require("node:fs");
const { dirname, join } = require("node:path");
const ts = require("typescript");

exports.load = function load(file, given = {}) {
  const module = { exports: {} }, { outputText } = ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  new Function("require", "module", "exports", outputText)((from) => given[from] ?? (/^(@\/|\.)/.test(from) ? load(join(from[0] === "@" ? "src" : dirname(file), from.replace("@/", "") + ".ts"), given) : require(from)), module, module.exports);
  return module.exports;
};
