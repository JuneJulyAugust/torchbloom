# Using the Math Academy archive

The [lesson index](../raw/math_academy/lessons/index.md) covers 33 courses. Start with a course and follow its numbered links to keep the teaching order. Use the topic ID to recognize shared material across courses. Preserve the course path when citing a specific capture because its prerequisites and graphics can differ.

## Questions and answers

In a lesson, read each question with its explanation and any preceding setup. Diagrams can carry essential data. Some examples refer to options or graphics that the capture omitted.

The [Grade 4 task index](../raw/math_academy/lesson-samples/grade-4/index.md) groups attempts by lesson. The [answer key](../wiki/math-academy/grade-4-answers.md) gives independent solutions based on the saved prompts and diagrams. A recorded result belongs to the attempt. For example, the last [review question](../raw/math_academy/lesson-samples/grade-4/tasks/12285528-least-common-multiples.md#question-4) shows $24$ and an incorrect result. The least common multiple of $8$ and $12$ is $24$, but the capture does not establish which value was submitted.

## Rebuilding the local index

Run these commands from the repository root with Node.js and the web dependencies installed.

```sh
node scripts/index-math-academy.cjs
node scripts/audit-math-academy-katex.cjs
node scripts/audit-math-academy-katex.cjs wiki/math-academy
```

The indexer writes one JSON object per line under `output/math-academy/`. Paths start at the repository root. Line numbers start at one. Regenerate the files after editing Markdown.

- `lessons.jsonl` lists each course position, topic, source, local prerequisites and question and explanation lines.
- `attempts.jsonl` links each prompt to its lesson, recorded result and independent answer. Use the task ID and question number together.
- `review.jsonl` points to empty pages, possible gaps in the text, missing visual context and flagged answers. Treat each entry as a reason to inspect the source. A match can be harmless, and missing content can leave no detectable marker.

The KaTeX audit checks delimiters, empty expressions, duplicated radical signs and parse errors. Its optional `--fix` mode only repairs the two observed radical export patterns. A valid equation can still give the wrong result. Before using an example for assessment, solve it from the prompt alone and check the explanation against that solution.
