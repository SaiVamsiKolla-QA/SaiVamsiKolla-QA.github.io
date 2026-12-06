# Jev QA helper

This optional development command uses Node's built-in fetch and the repository's `.mjs` conventions. It adds no dependency, browser code, or public portfolio claim. The static site never needs an API key.

## Verified API details (2026-09-26)

Read [TypeSafe's documentation index](https://docs.typesafe.ai/llms.txt), [OpenRouter's Jev guide](https://openrouter.ai/docs/guides/community/jev), and the [Decisions reference](https://openrouter.ai/docs/api/api-reference/alphadecisions/submit-a-decisions-request) before changing the contract. The originally supplied questions-and-answers reference URL redirects to that Decisions reference.

- Model: `typesafe/jev-1.13`. OpenRouter's dedicated guide says it is available with an OpenRouter API key; no separate TypeSafe account is required. Authenticated access must still be verified by a live request. The general `/api/v1/models` catalog did not list this model during inspection; do not substitute `typesafe/jev-router`, which is a different model.
- Endpoint: `POST https://openrouter.ai/api/alpha/decisions`, with `Authorization: Bearer <key>` and `Content-Type: application/json`.
- Body: `{ "model": "typesafe/jev-1.13", "state": <report>, "questions": { <id>: { "type": <type>, "instructions": <question>, "criteria": <rubric> } } }`.
- Choice criteria map option names to descriptions. Answers contain `choice`, `probabilities`, and `confidence`.
- Score criteria are ordered descriptions, indexed from zero. Answers contain a fractional `score`, `probabilities`, `legend`, and `confidence`. This helper's impact scale is 0–3, not 1–10.
- Noul criteria describe `true` and `false`. Its `noul` answer is P(yes), from 0 to 1; there is no separate confidence field.
- The [OpenRouter model listing](https://openrouter.ai/models?q=typesafe) showed **USD $0.042 per million input tokens and $0 per output token**. The guide states that `usage.cost` is USD. The helper prefers this returned actual cost, including zero. If absent, it labels the calculation from returned input tokens and that dated price as an **estimate**. Without input usage, cost is unavailable. Recheck pricing before substantial use.

Jev gives narrow structured judgments, not explanations or root-cause proof. Use it to suggest bug categories, compare impact against a rubric, or group summarized failures. A single demonstration does not validate its accuracy on your QA workload. Confidence describes the returned distribution, not guaranteed correctness. A Noul near 0.5 or a low-confidence choice/score needs more evidence and human judgment. The helper never changes tickets or makes release decisions.

## Secure setup on macOS / zsh

Use a Node version supported by `package.json` (`^22.22.0` or `>=24.8.0`). Create a key in [OpenRouter Settings](https://openrouter.ai/settings/keys), with an appropriate spending limit. In **your own Terminal**, run:

```zsh
read -rs 'OPENROUTER_API_KEY?OpenRouter API key: '
export OPENROUTER_API_KEY
printf '\n'
```

Enter the key only at the hidden Terminal prompt. Do not paste it into chat, type a literal key in an `export` command, print the environment, enable shell tracing, or save it in this repository. This session-only setup avoids storing the value in shell history or a file. Use a trusted password manager or macOS Keychain for persistent storage, and load it into the environment only when needed. Clear the session variable afterward with `unset OPENROUTER_API_KEY`.

An export in Terminal does not change an already-running Codex app's environment. Run the demo in that same Terminal, or launch a new Codex process from the configured environment. Never put the key in browser JavaScript, HTML, fixtures, a committed file, or a chat message. The helper reads only `OPENROUTER_API_KEY`; it does not search credential stores or load `.env` files.

## Usage

From this repository:

```sh
npm run jev -- --demo --dry-run
npm run jev -- --demo
```

The demo sends **one request with three questions** about a fictional checkout retry causing duplicate orders and simulated charges. It prints the category, potential impact, probability that human investigation is needed, returned confidence and distributions, wall-clock request time in milliseconds, token usage, and actual cost or a labelled estimate. `--dry-run` prints the payload locally without a key or network request. It includes the report text; do not share that output for private reports without reviewing it.

To classify a different report, prepare a JSON string or object **outside the public website repository**. Remove secrets and unnecessary personal data. Review the exact report and explicitly approve sending it to OpenRouter and TypeSafe before using:

```sh
npm run jev -- --file /absolute/path/report.json --dry-run
npm run jev -- --file /absolute/path/report.json --allow-external
```

`--allow-external` is a deliberate acknowledgement, not a data sanitizer. Codex must ask before sending private project files, logs, or customer data. Read access or a generic classification request is not that approval. The default demo sends only its built-in synthetic state and rubric, never repository files. Process multiple authorized reports separately; this CLI accepts one report per request and performs no automatic retries.

## Failure handling and verification

The helper rejects missing credentials before sending, applies a 30-second timeout, refuses redirects, validates answer types/ranges, and redacts the configured key and common bearer-key patterns from output. HTTP errors show the status and sanitized message. Non-JSON bodies are omitted. Failure cost is unknown: a timeout does not prove that processing or billing never occurred. Error messages may still quote report content; inspect them before sharing.

Run `npm run test:jev` for offline protocol, consent-gate, credential, redaction, malformed-response, and cost-handling tests. These use a synthetic response fixture; they do not establish real model access or decision accuracy. The live command is separate and is never part of CI. Existing website checks remain documented in `TESTABILITY.md`.

The reusable personal skill is installed at `~/.codex/skills/jev-qa/SKILL.md`. In a session that discovers it, say **“Use Jev to classify these bug reports”** or invoke `$jev-qa`. It uses this helper and requires the same data approval and environment configuration.
