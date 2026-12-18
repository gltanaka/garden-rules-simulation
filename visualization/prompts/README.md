# Prompts & graph

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [Prompts & graph](http://127.0.0.1:8000/visualization/prompts/). The page uses local ES modules, Markdown and SVG files. Serving the entire repository makes the prompt cards under `.pdd/cards/` available. Keep the root `.nojekyll` for GitHub Pages. No build, CDN or network connection is needed for local reading. GitHub, hosted receipts and external sources require internet access.

## Explore the comparison

- Use a filter to trace related sections and routes. Each arrow leads to the numbered section or sections that receive the named information. Amber marks clauses for review. The dashed line follows the fertilizer citation from IX.6 to VI.E. The list check travels back to IX.
- Choose a section, destination number or route to read the prompt. The reader opens its interface card and preserves the verbatim City text. Select the card to open the full-size SVG.
- Select a report or follow a document link. Copy the address to share the open document, for example [the hosted evidence](https://gltanaka.github.io/garden-rules-simulation/visualization/prompts/?doc=comparison/simcity-kernel-evidence.md) or [plot responsibility](https://gltanaka.github.io/garden-rules-simulation/visualization/prompts/?doc=proposed/prompts/plot-responsibility.prompt.md). The graph opens with hosted evidence below it when no document is specified.

## Maintenance

`graph-data.mjs` records the sections, typed connections and route branches. Keep the proposed connection names aligned with the [dependency map](https://gltanaka.github.io/garden-rules-simulation/visualization/prompts/?doc=evidence/proposed-dependency-map.md) and the route calls aligned with each prompt. The two sets of [adopted](https://gltanaka.github.io/garden-rules-simulation/visualization/prompts/?doc=adopted/contracts/adopted-contracts.md) and [proposed](https://gltanaka.github.io/garden-rules-simulation/visualization/prompts/?doc=proposed/contracts/garden-simulation.md) contracts describe the runtime payloads.

`markdown.mjs` renders the repository's Markdown subset. It accepts prompt, contract and Story paths under each version, the five report tabs, and the root and comparison READMEs. Relative links resolve against the source file. Supporting READMEs outside that list open formatted on GitHub. Raw HTML is escaped except for the prompt disclosure structure.

Run `node --test visualization/prompts/reader.test.mjs`, `pdd draw --check` and `pdd lint` from the root. In browser checks, wait for `window.__PROMPTS_READY__ === true` after opening a document. The flag resets when a new load starts.
