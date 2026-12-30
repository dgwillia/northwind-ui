# Rules for AI agents working in Northwind UI

These rules are enforced by `npm run check` (ESLint, TypeScript and generated-file checks) and `npm run parity`
(code vs Figma components). CI runs both.

## Source of truth (read this first)

- **Tokens: Figma leads.** Colours, spacing, radius and type are decided in Figma variables and synced into
  `/tokens`. Code never edits tokens.
- **Components: code leads. Figma mirrors it.** Props, allowed values, defaults and states are defined in
  `src/components`. If Figma and code disagree about a component, Figma is wrong and gets fixed.
- **Gaps:** anything one side can't express is listed in `GAPS.md`. Check it before reporting a difference as a
  bug, and add to it when you find something new.

## Building screens

1. Build only from `@northwind/ui`: Alert, Button, Card, ColorSchemeSwitch, DataTable, Stack, StatusLabel, Text,
   TextField. Never import `@mui/*` (including `@mui/x-*`) or `@emotion/*` in product code or stories.
2. Before using a component, read its docs with `/component-docs` (or the Storybook MCP): when to use it, when not
   to, its props and examples. Read the Guidelines page that fits the task (Writing, Layout, Colour and tokens,
   Accessibility, Motion). Follow `DESIGN.md`.
3. Layout with `Stack`, text with `Text`. No `style`, `sx`, `className`, hex or `rgb()` values.
4. If something you need doesn't exist, build the closest thing from what does, and **list the gap in your PR**.
   Do not work around the system. Reported gaps are how it improves.
   "Closest thing" means composing existing components in their normal way (rows of Stack and Text for a list).
   A workaround means making a component do something it isn't for, or recreating a missing component's look
   by hand (fake table columns with fixed widths). If you're unsure which it is, it's a gap: list it.

## Changing the system

5. Never edit `tokens/`, `src/theme/generated/` or the generated section of `DESIGN.md` by hand. Tokens come from
   Figma. See CLAUDE.md for the sync procedure.
6. Component styling goes in `src/theme/components.ts`, using theme values only. Not inside the wrapper components.
7. Wrapper components expose small, named props. Don't add `sx`, `className`, `style` or MUI's `color` to them.
8. Stories are examples agents copy, so write them as product code:
   - Import only from `@northwind/ui` and Storybook. For layout use `parameters: { northwind: { layout, maxWidth } }`.
     Storybook copies a story's imports into the examples agents read.
   - Name a story by what it shows: `WithError`, `HeadingWithStatus`, `EmptyWithMessage`. Not `Default`, `Error` or
     `Overview`. Agents often choose a story from its name alone.
   - Put the three most useful stories first: agents get only the first three in full. Usually an example with
     real content and every part filled in, then the states that matter.
   - Use realistic content (site names, real messages), not "Label" or "Value".
   - Tag a story `!manifest` if agents shouldn't learn from it (reference pages, test-only states).
   - When a component's behaviour could break without TypeScript noticing, add a `play` test that checks what the
     browser renders (see `ColourRolesMatchTheme` in Text's stories).

## Working

9. Run `npm run check` and `npm run test:stories` before you open a pull request. Both must pass. Story tests
   render every story, run its `play` function and check accessibility. Fix only failures your change caused;
   report others. Ask before changing a design to fix contrast. If you changed a component's props or JSDoc,
   also run `npm run build-storybook && npm run manifest:check && npm run parity`, then update the Figma component and its description to
   match (see CLAUDE.md).
10. Do not merge pull requests. A person merges them.

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. To test stories in the CLI run:
   ```sh
   npx storybook tools test run [files...]   # every story, or these story files
   npx storybook tools test run --changed    # the stories your changes affect
   ```
4. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
