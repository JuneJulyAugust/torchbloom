#!/usr/bin/env node

/**
 * Audit every Math Academy Markdown math span with KaTeX.
 *
 * Usage:
 *   node scripts/audit-math-academy-katex.cjs [path] [--summary] [--samples]
 *   node scripts/audit-math-academy-katex.cjs --fix
 *
 * `--fix` intentionally contains only the two confirmed duplicate radical patterns.
 */

const fs = require("node:fs");
const path = require("node:path");
const katex = require(path.join(__dirname, "..", "web", "node_modules", "katex"));

const fixMode = process.argv.includes("--fix");
const summaryOnly = process.argv.includes("--summary");
const samplesOnly = process.argv.includes("--samples");
const targetArgument = process.argv.slice(2).find((argument) => !argument.startsWith("--"));
const target = path.resolve(targetArgument || path.join(__dirname, "..", "raw", "math_academy"));

function markdownFiles(root) {
  if (fs.statSync(root).isFile()) return root.endsWith(".md") ? [root] : [];
  const files = [];
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const fullPath = path.join(root, entry.name);
    if (entry.isDirectory()) files.push(...markdownFiles(fullPath));
    else if (entry.isFile() && entry.name.endsWith(".md")) files.push(fullPath);
  }
  return files;
}

function escaped(text, index) {
  let count = 0;
  for (let cursor = index - 1; cursor >= 0 && text[cursor] === "\\"; cursor -= 1) count += 1;
  return count % 2 === 1;
}

function lineNumber(text, index) {
  let line = 1;
  for (let cursor = 0; cursor < index; cursor += 1) if (text[cursor] === "\n") line += 1;
  return line;
}

function extractMath(text) {
  const expressions = [];
  const failures = [];
  let cursor = 0;
  let fence = null;
  while (cursor < text.length) {
    const atLineStart = cursor === 0 || text[cursor - 1] === "\n";
    if (atLineStart) {
      const match = text.slice(cursor).match(/^( {0,3})(`{3,}|~{3,})/);
      if (match) {
        const marker = match[2][0];
        const length = match[2].length;
        if (!fence) fence = { marker, length };
        else if (fence.marker === marker && length >= fence.length) fence = null;
        cursor += match[0].length;
        continue;
      }
    }
    if (fence || text[cursor] !== "$" || escaped(text, cursor)) {
      cursor += 1;
      continue;
    }
    const display = text[cursor + 1] === "$";
    const openingLength = display ? 2 : 1;
    const start = cursor + openingLength;
    let end = start;
    if (display) {
      while (end < text.length - 1 && !(text[end] === "$" && text[end + 1] === "$" && !escaped(text, end))) end += 1;
      if (end >= text.length - 1) {
        failures.push({ line: lineNumber(text, cursor), kind: "delimiter", message: "Unclosed display math delimiter" });
        break;
      }
    } else {
      while (end < text.length && !(text[end] === "$" && !escaped(text, end))) {
        if (text[end] === "\n") break;
        end += 1;
      }
      if (end >= text.length || text[end] === "\n") {
        failures.push({ line: lineNumber(text, cursor), kind: "delimiter", message: "Unclosed inline math delimiter" });
        cursor = end + 1;
        continue;
      }
    }
    expressions.push({ start, end, expression: text.slice(start, end), display, line: lineNumber(text, cursor) });
    cursor = end + openingLength;
  }
  return { expressions, failures };
}

function repairRadicals(text) {
  const { expressions, failures } = extractMath(text);
  if (failures.length) return text;
  let result = "";
  let cursor = 0;
  for (const { start, end, expression } of expressions) {
    // A copied radical can be part of the index, with the actual degree
    // in the radicand. Both orders parse, but only one matches the source.
    const repaired = expression
      .replace(/\\sqrt\[√([^\]\n]+)\]\{([3-7𝑛])\}/gu, "\\sqrt[$2]{$1}")
      .replaceAll("\\sqrt{√", "\\sqrt{");
    result += text.slice(cursor, start) + repaired;
    cursor = end;
  }
  return result + text.slice(cursor);
}

const warning = console.warn;
const error = console.error;
console.warn = () => {};
console.error = () => {};

const failures = [];
let expressionCount = 0;
let changedFiles = 0;
const files = markdownFiles(target);
for (const filePath of files) {
  let text = fs.readFileSync(filePath, "utf8");
  if (fixMode) {
    const normalized = repairRadicals(text);
    if (normalized !== text) {
      fs.writeFileSync(filePath, normalized);
      text = normalized;
      changedFiles += 1;
    }
  }
  const extracted = extractMath(text);
  expressionCount += extracted.expressions.length;
  for (const failure of extracted.failures) failures.push({ filePath, ...failure });
  for (const entry of extracted.expressions) {
    if (!entry.expression.trim() || /\\sqrt(?:\{|\[)√/.test(entry.expression)) {
      failures.push({ filePath, line: entry.line, kind: "export", message: "Empty math or duplicate radical glyph" });
      continue;
    }
    try {
      katex.renderToString(entry.expression, { displayMode: entry.display, strict: false, throwOnError: true });
    } catch (caught) {
      failures.push({
        filePath,
        line: entry.line,
        kind: entry.display ? "display" : "inline",
        message: caught.message.replace(/\s+/g, " "),
        expression: entry.expression.replace(/\s+/g, " ").trim(),
      });
    }
  }
}

console.warn = warning;
console.error = error;
if (fixMode) console.log(`Applied verified repairs to ${changedFiles.toLocaleString()} Markdown files.`);
console.log(`KaTeX audit: ${expressionCount.toLocaleString()} expressions in ${files.length.toLocaleString()} Markdown files.`);
if (!failures.length) {
  console.log("KaTeX audit passed: no malformed delimiters or parse failures.");
  process.exit(0);
}
console.log(`KaTeX audit failed: ${failures.length.toLocaleString()} issue(s).`);
if (summaryOnly) {
  const groups = new Map();
  for (const failure of failures) {
    const key = `${failure.kind}: ${failure.message.replace(/ at position .*/, "")}`;
    groups.set(key, (groups.get(key) || 0) + 1);
  }
  for (const [key, count] of [...groups.entries()].sort((a, b) => b[1] - a[1])) console.log(`${count}  ${key}`);
  process.exit(1);
}
if (samplesOnly) {
  const samples = new Map();
  for (const failure of failures) {
    const key = `${failure.kind}: ${failure.message.replace(/ at position .*/, "")}`;
    if (!samples.has(key)) samples.set(key, failure);
  }
  for (const [, failure] of samples) {
    console.log(`${path.relative(process.cwd(), failure.filePath)}:${failure.line}: ${failure.kind}: ${failure.message}`);
    if (failure.expression) console.log(`  ${failure.expression.slice(0, 500)}`);
  }
  process.exit(1);
}
for (const failure of failures.slice(0, 200)) {
  console.log(`${path.relative(process.cwd(), failure.filePath)}:${failure.line}: ${failure.kind}: ${failure.message}`);
  if (failure.expression) console.log(`  ${failure.expression.slice(0, 300)}`);
}
process.exit(1);
