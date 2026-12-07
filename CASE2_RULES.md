Case 2 rules

**Tools**
Playwright Test Agents (planner, generator, healer) in Claude Code 2.1.335, model claude-sonnet-5-5 (set in .claude/settings.json), auto mode. Auto-updates are off.

Claude Code runs only in C:\thesis\tests and does not read the Conduit source code.

The only MCP server is playwright-test. All other connectors are disabled for this folder.
No other AI tools.

Prompt templates were prepared before Case 2.

**Input for the agents**
case2/test-cases.md: my 16 frozen test cases (ID, title, preconditions, test data, steps, expected results). No notes, no defects, no baseline results. Frozen with the Git tag case2-input. The agents must not change it.

Required structure: one file per test case (case2/tc-XX-name.spec.ts), test 'TC-X Title', one test.step('CPn ...') per checkpoint, expect.soft for checks.

**Agents**
Planner: gets only a general request, the seed test and the test accounts, not my test cases. Its plan in specs/ is compared with my 32 checkpoints only and is not used for the suite.

Generator: gets case2/test-cases.md. Extra tests are deleted, missing checkpoints count as not covered.

Healer: runs on tests that fail after generation. I don't tell it which failures are known defects. Its changes and skipped tests are recorded separately.

Agents run in the foreground, so I can see each step.

If an agent shows no new step for 10 minutes, I stop it and log it as stuck. Each agent gets at most two attempts per task.

**My work**
Prompting: I write and correct the prompts. Every prompt is saved in prompts/ (01-planner.md, 02-generator.md, ...) with the date.

Review: I check every checkpoint against the test basis.

Fixing: after the review, I fix by hand only what is needed. Each fix is logged per checkpoint with its type. I commit the AI output before and after my fixes.

**Safety and logging**
I commit before every agent session and check git diff afterwards. Changes outside case2/ and specs/ are reverted and logged in the AI log.

AI problems go to the AI log as they happen. Cost: /usage at the end of every session.

Time log: agent working = AI, full suite runs = Machine, everything else = My time.

Quick lookups in the app while reviewing or fixing count as that activity; deliberate browsing counts as Exploration.