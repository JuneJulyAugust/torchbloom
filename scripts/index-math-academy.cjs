#!/usr/bin/env node
// Rebuild the local archive index. See docs/math-academy-archive.md.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

process.chdir(path.resolve(__dirname, ".."));
const root = "raw/math_academy";
const key = "wiki/math-academy/grade-4-answers.md";
const read = file => fs.readFileSync(file, "utf8");
const resolve = (file, url) => path.join(path.dirname(file), url);
const lessons = [];
const attempts = [];
const review = [];
const pages = new Set();
const issues = [
  [/_No lesson text was available/, "empty lesson"],
  [/^> (Incomplete capture|Reconstructed from)/, "capture note"],
  [/(?:^|\s)\*\*(?=\s|[.,:;!?]|$)|\*{4}/, "possible lost emphasis or words"],
  [/\b(?:is and|are and|is paired with both and|from to is|equal to the following$)/, "possible missing values"],
];

function lesson(file, position) {
  const text = read(file);
  const lines = text.split("\n");
  const topicId = Number.parseInt(path.basename(file), 10);
  assert(lines.includes("Topic ID: " + topicId), file);
  const source = lines.find(line => line.startsWith("Source: "))?.slice(8);
  assert.equal(new URL(source).pathname, "/topics/" + topicId, file);
  assert(!pages.has(file), "Duplicate course entry " + file);
  pages.add(file);
  const start = lines.indexOf("## Prerequisites");
  const end = lines.indexOf("## Lesson");
  assert(start > 0 && end > start, file);
  const prerequisites = [...lines.slice(start, end).join("\n").matchAll(/\]\(([^)]+)\)/g)]
    .map(match => resolve(file, match[1]));
  const examples = [];
  let heading;
  let questionLine;
  let explanationLine;
  function finish(stop) {
    if (!questionLine) return;
    assert(explanationLine && lines.slice(questionLine, explanationLine - 1).join("").trim(), file + ":" + questionLine);
    assert(lines.slice(explanationLine, stop).join("").trim(), file + ":" + explanationLine);
    examples.push({ heading, questionLine, explanationLine, endLine: stop });
    questionLine = explanationLine = undefined;
  }
  for (let i = end + 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("### ")) {
      finish(i);
      heading = line.slice(4);
    } else if (line === "#### Question") {
      assert(!questionLine && heading, file);
      questionLine = i + 1;
    } else if (line === "#### Explanation") {
      assert(questionLine && !explanationLine, file);
      explanationLine = i + 1;
    }
    for (const [pattern, reason] of issues) {
      if (pattern.test(line)) review.push({ file, line: i + 1, reason });
    }
  }
  finish(lines.length);
  if (!text.includes("![") && /(?:diagram|graph|figure|model|matrix|picture|table) (?:shown )?(?:above|below)/i.test(text)) {
    review.push({ file, line: end + 1, reason: "visual reference without a linked image" });
  }
  lessons.push({ file, position, topicId, title: lines[0].slice(2), source, prerequisites, examples });
}

const files = fs.readdirSync(root, { recursive: true }).filter(file => file.endsWith(".md")).sort();
for (const relative of files.filter(file => /\/lessons\/[^/]+\/index\.md$/.test(file))) {
  const index = path.join(root, relative);
  let position = 0;
  for (const match of read(index).matchAll(/\]\((\.\/\d+-[^)]+\.md)\)/g)) {
    lesson(resolve(index, match[1]), ++position);
  }
  assert(position, index);
}
for (const file of files.filter(file => /\/lessons\/[^/]+\/\d+-/.test(file))) {
  assert(pages.has(path.join(root, file)), "Unindexed lesson " + file);
}
for (const entry of lessons) {
  for (const prerequisite of entry.prerequisites) assert(pages.has(prerequisite), entry.file + " -> " + prerequisite);
}

const answers = new Map();
let section;
for (const [i, line] of read(key).split("\n").entries()) {
  if (line.startsWith("## Task ")) section = line.slice(8);
  if (!line.startsWith("- [Q")) continue;
  const [, number, target, anchor, answer] = line.match(/^- \[Q(\d+)\]\((.+)#question-(\d+)\) (.+)$/);
  assert.equal(number, anchor);
  const file = resolve(key, target);
  assert(path.basename(file).startsWith(section + "-"), line);
  const id = file + "#" + number;
  assert(!answers.has(id), "Duplicate answer " + id);
  answers.set(id, { answerLine: i + 1, answer, needsReview: answer.startsWith("**Review**") });
}
for (const relative of files.filter(file => file.includes("/tasks/"))) {
  const file = path.join(root, relative);
  const taskId = Number.parseInt(path.basename(file), 10);
  const text = read(file);
  const related = resolve(file, text.match(/Related lesson:\*\* \[.+\]\((.+)\)/)[1]);
  assert(pages.has(related), file);
  assert(text.includes("#task-" + taskId + ")"), file);
  const blocks = text.split(/^### Question /m);
  let line = blocks.shift().split("\n").length;
  assert(blocks.length, file);
  for (const [i, block] of blocks.entries()) {
    const number = i + 1;
    const id = file + "#" + number;
    const prompt = block.match(/^\*\*Prompt:\*\* (.+)$/m)?.[1];
    const result = block.match(/^- \*\*Result:\*\* (Correct|Incorrect)$/m)?.[1];
    const graphics = [...block.matchAll(/!\[.*?\]\(([^)]+)\)/g)].map(match => resolve(file, match[1]));
    for (const graphic of graphics) assert(fs.existsSync(graphic), graphic);
    const solution = answers.get(id);
    assert(block.startsWith(number + ".\n") && prompt && result && solution, id);
    attempts.push({ file, line, taskId, number, lesson: related, prompt, graphics, result, key, ...solution });
    if (solution.needsReview) review.push({ file, line, reason: solution.answer });
    answers.delete(id);
    line += block.split("\n").length - 1;
  }
}
assert.equal(answers.size, 0, "Answers without prompts");
fs.mkdirSync("output/math-academy", { recursive: true });
for (const [name, rows] of Object.entries({ lessons, attempts, review })) {
  fs.writeFileSync("output/math-academy/" + name + ".jsonl", rows.map(row => JSON.stringify(row) + "\n").join(""));
  console.log(name, rows.length);
}
