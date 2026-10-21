import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import postcss from "postcss";

const tokenFile = path.resolve("src/app/tokens.css");
const problems = [];
const namedColors = new Set(("aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgrey darkgreen darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray grey green greenyellow honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgrey lightgreen lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen").split(" "));
const references = value => [...value.matchAll(/var\(\s*(--[\w-]+)/g)].map(match => match[1]);
const colorFunctions = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(\s*(?!var\(|from\s+var\()/i;
const hex = /#[\da-f]{3,8}\b/i;
async function sourceFiles(directory) {
  const result = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) result.push(...await sourceFiles(file));
    else if (/\.(css|tsx?)$/.test(file)) result.push(file);
  }
  return result;
}

const tokenRoot = postcss.parse(await readFile(tokenFile, "utf8"));
const definitions = new Map();
tokenRoot.walkDecls(decl => {
  if (definitions.has(decl.prop)) problems.push(`Duplicate token ${decl.prop}`);
  definitions.set(decl.prop, decl.value);
});
const visited = new Set();
function visit(name, chain = []) {
  if (chain.includes(name)) { problems.push(`Token cycle: ${[...chain, name].join(" -> ")}`); return; }
  if (visited.has(name)) return;
  if (!definitions.has(name)) { problems.push(`Undefined shared token ${name}`); return; }
  for (const dependency of references(definitions.get(name))) visit(dependency, [...chain, name]);
  visited.add(name);
}
for (const name of definitions.keys()) visit(name);

let stylesheets = 0;
for (const file of await sourceFiles("src")) {
  if (path.resolve(file) === tokenFile) continue;
  const text = await readFile(file, "utf8");
  const relative = file.replaceAll(path.sep, "/");
  if (!file.endsWith(".css")) {
    if (/\b(?:glowColor|backgroundColor|color)\s*(?:=|:)\s*["'](?:#[\da-f]{3,8}\b|rgba?\()/i.test(text)) {
      problems.push(`${relative}: inline color must reference a shared token`);
    }
    continue;
  }
  stylesheets++;
  postcss.parse(text, { from: file }).walkDecls(decl => {
    const value = decl.value.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, "").replace(/url\([^)]*\)/gi, "");
    const words = value.match(/[a-z_-][\w-]*/gi) ?? [];
    const named = /color|background|border|shadow|outline|fill|stroke|mask|^--/.test(decl.prop)
      && words.some(word => namedColors.has(word.toLowerCase()));
    const channels = /^--.+-rgb$/.test(decl.prop) && /^\s*\d+\s*,\s*\d+\s*,\s*\d+\s*$/.test(value);
    if (hex.test(value) || colorFunctions.test(value) || named || channels) {
      problems.push(`${relative}:${decl.source.start.line}: ${decl.prop} contains a raw color; use tokens.css`);
    }
    if (decl.prop.startsWith("--") && references(decl.value).includes(decl.prop)) {
      problems.push(`${relative}:${decl.source.start.line}: ${decl.prop} references itself`);
    }
  });
}
if (!(await readFile("src/app/globals.css", "utf8")).includes('@import "./tokens.css"')) {
  problems.push("globals.css must import tokens.css");
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Color system OK: ${definitions.size} shared tokens, ${stylesheets} stylesheets, no raw colors or token cycles.`);
}
