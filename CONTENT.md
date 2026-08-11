# Portfolio editorial content specification

This file is the editorial specification for the portfolio. It is not a build-time source of truth and does not generate `index.html`. Any content change must be reflected in both this file and `index.html`.

Last synchronized: August 2026.

## Editorial rules

- Present Sai as a quality engineer who designs systems, understands product risk, promotes testability, and communicates release confidence.
- Primary role: **Senior SDET · AI Quality Engineer**.
- Keep core positioning focused on AI systems, APIs, UI automation, test automation framework development, testability, observability, failure diagnosis, quality engineering, and release confidence.
- Keep factual Guidewire and insurance systems experience visible as an additional specialty in Experience and Credentials.
- Do not make Guidewire the primary portfolio headline or introduce it into unrelated sections.
- Do not promote defect counts as proof of seniority.
- Describe personal repositories as active builds, prototypes, architecture-stage work, or early explorations.
- Do not invent project outcomes, test results, coverage, maturity, production usage, screenshots, or business impact.
- Use tools as evidence of engineering decisions, not as repeated inventories.
- Preserve the resume path and download behavior: `files/SaiVamsiKolla_Resume.pdf`.
- Keep one responsive semantic HTML document for every viewport.

## Header

Navigation:

1. Expertise → `#expertise`
2. Projects → `#building`
3. Experience → `#experience`
4. About → `#about`
5. Contact → `#contact`

Primary header action: View Resume → `files/SaiVamsiKolla_Resume.pdf` in a new tab.

Secondary control: persisted light/dark theme toggle.

## Hero

Role:

> Senior SDET · AI Quality Engineer

Name and H1:

> Sai Vamsi Kolla

Positioning:

> Quality engineering for AI systems, APIs, microservices and UI automation.

Supporting copy:

> I test how AI systems, APIs and web applications behave under realistic conditions. I design automation, model difficult data and failure paths, improve testability and use logs, traces, browser and network evidence to diagnose failures.

Primary CTA:

> View Resume

Secondary CTA:

> View engineering projects

Availability:

> Vancouver, BC, Canada. Canadian citizen. Eligible to apply for TN status for qualifying U.S. roles.

Professional links:

- GitHub: <https://github.com/SaiVamsiKolla-QA>
- LinkedIn: <https://www.linkedin.com/in/saivamsi-kolla/>
- Sai Vamsi Kolla → `#contact`

Photo caption:

> Building confidence in complex systems

## Evidence strip

- **7+ years:** Quality engineering
- **20 QA engineers:** Coordinated across distributed teams
- **Building now:** Test automation frameworks for AI, APIs and web apps

No defect counts belong in this strip.

## What I engineer

Section heading:

> What I engineer

Introduction:

> Most of my work falls into three areas: testing AI behavior, testing APIs beyond the happy path, and building reliable browser automation.

### AI systems and behavioral quality

Plain-language explanation:

> I test whether AI systems understand user intent, use tools correctly, follow expected rules and produce useful results. I also look at what happens when information is missing, ambiguous or incorrect.

Evidence areas:

- User intent and expected behavior
- Tool-use validation
- Output quality and failure handling
- Testing non-deterministic systems

### API, microservices and realistic data

Plain-language explanation:

> I test APIs and service boundaries beyond the happy path with realistic data, integration scenarios and deliberately difficult inputs.

Evidence areas:

- API contracts and schema validation
- Integration and fuzz testing
- Realistic and stateful test data
- Missing, extreme and invalid inputs

### UI automation, testability and observability

Plain-language explanation:

> I use Playwright to build browser tests that are stable enough to trust in CI. When a test fails, I look at the network, console, traces and application state instead of relying on screenshots alone.

Evidence areas:

- Semantic locators and reusable fixtures
- Network, console and trace debugging
- Accessibility and responsive checks
- CI smoke and regression tests

## Engineering projects

Section heading:

> Building now

Supporting copy:

> These are active projects I use to build and experiment with AI, API and browser testing.

All three entries use the status **Active build** plus a concise maturity label.

### qa-agent

- **Maturity:** Evaluation baseline implemented
- **Problem:** Small local language models can sound confident while producing inconsistent or unsupported testing guidance.
- **Implemented:** I built a local RAG-based testing mentor with document ingestion, grounded retrieval, citations, abstention rules and an evaluation harness. The current work is focused on improving retrieval quality and making the evaluations more reliable.
- **Technologies:** Python, pytest, ChromaDB, DeepEval
- **Repository:** <https://github.com/SaiVamsiKolla-QA/qa-agent>

### fhir-contract-fuzz

- **Maturity:** Contract testing foundation implemented
- **Problem:** APIs can behave correctly with normal data but fail when requests contain missing, unusual or invalid values. These failures are difficult to discover with happy-path tests alone.
- **Implemented:** I built the first contract and fuzz-testing setup to send both normal and unusual API inputs and validate the responses. The project is now expanding into more workflow and failure scenarios.
- **Technologies:** pytest, Schemathesis, Pydantic, Docker
- **Repository:** <https://github.com/SaiVamsiKolla-QA/fhir-contract-fuzz>

### medusa-checkout-e2e

- **Maturity:** CI foundation implemented
- **Problem:** Checkout spans storefront, backend, data and third-party boundaries where timing and state make brittle UI tests easy to create.
- **Implemented:** I set up the Medusa application in Docker and built the first Playwright test structure around it. The project currently has reusable page abstractions, controlled test data, startup checks, smoke tests, Allure reporting and CI. I’m now expanding the cart and checkout scenarios.
- **Technologies:** Playwright, JavaScript, Docker, Allure
- **Repository:** <https://github.com/SaiVamsiKolla-QA/medusa-checkout-e2e>

## Experience and leadership

Section heading:

> Quality ownership across AI products, digital commerce, insurance systems and complex enterprise platforms.

Introduction:

> Recent work is organized around the systems, risks and responsibilities I owned, not a repeated resume inventory.

### Quality Engineer · mimik

**Vancouver · 2026 to present**

Own quality engineering for a multi-agent AI product across AI behavior, APIs, microservices, data flows and end-to-end product risk.

- Defined the test strategy and quality process for a new AI product area.
- Built API and service automation using Schemathesis and pytest.
- Designed tests for expected AI behavior, structured outputs, difficult data and cross-service failures.
- Improved testability through logging, reporting, tracing and deterministic test data.

### Test Lead · HCLTech, client Meta

**Vancouver · 2025 to 2026**

Led functional quality work for AI-assisted commerce workflows across 10–15 merchant integrations on iOS, Android, and Shopify.

- Coordinated the work of 20 offshore QA engineers.
- Aligned product, engineering, and QA around integration risk and release readiness.
- Supported quality decisions across multiple merchant and platform boundaries.

### Senior QA Analyst · Peace Hills General Insurance

**Edmonton · 2022 to 2024**

At Peace Hills, I tested insurance workflows across Guidewire ClaimCenter, PolicyCenter and BillingCenter, including the APIs and integrations connecting them to other systems.

- Built the team’s first Selenium and Python regression automation framework.
- Worked across API, database, integration and functional testing.
- Tested complex claims and insurance workflows across connected systems.

### Earlier experience

- **QA Analyst · TELUS · 2021 to 2022:** System integration, regression and A/B validation across 12 Agile releases.
- **Software Engineer, QA · Accenture · 2016 to 2019:** Supported enterprise Guidewire implementations through UI, API, database, integration and release validation.

## Quality-engineering approach

Section heading:

> Four steps from intent to confidence.

Introduction:

> A concise loop for making product risk, system behavior and failure evidence understandable.

1. **Understand intent and product risk:** Clarify what the system must accomplish and where behavior, data, integration, accessibility or reliability can fail.
2. **Model realistic data and failure paths:** Create valid, missing, extreme, contradictory, invalid and stateful scenarios.
3. **Validate contracts and behavior:** Check service boundaries and deterministic results, then evaluate AI behavior against clear expectations.
4. **Diagnose failures and communicate confidence:** Connect logs, traces, browser evidence and system state to explain failures, coverage and remaining risk.

## Credentials

### Certifications

- ISTQB Advanced Test Automation Engineer, 2025, Advanced
- AWS Certified AI Practitioner, 2024, Early adopter
- Guidewire Certified Associate, 2024, Insurance Suite Analyst
- ISTQB Certified Tester, 2018, Foundation level

### Education

- Master of Science, Internetworking Technologies, University of Alberta, 2021
- Bachelor of Technology, Information Technology, GITAM University, 2015

## About

> I moved from India to Canada in 2019 for my master’s degree and progressed from dishwasher to front supervisor while studying.

> That experience strengthened the adaptability, ownership, calm coordination and persistence I now bring to quality engineering and technical leadership.

## Contact call to action

Heading:

> Need complex systems to be testable and explainable?

Supporting copy:

> I work on AI systems, build reliable test automation, create realistic test data and make failures easier to diagnose.

Primary action:

- Sai Vamsi Kolla: <mailto:saivamsikolla@gmail.com>

Supporting links:

- LinkedIn: <https://www.linkedin.com/in/saivamsi-kolla/>
- GitHub: <https://github.com/SaiVamsiKolla-QA>
- Resume: `files/SaiVamsiKolla_Resume.pdf`

Location and availability:

- **Location:** Vancouver, BC
- **Availability:** Canada and US opportunities

## Footer

- Sai Vamsi Kolla
- Senior SDET · AI Quality Engineer
- “Static, lightweight, and designed for testability.”
- Back-to-top anchor

## Metadata

- Page title: `Sai Vamsi Kolla | Senior SDET · AI Quality Engineer`
- Meta description: `Sai Vamsi Kolla is a Senior SDET and AI Quality Engineer who tests AI-agent behavior, APIs, microservices, and web applications through realistic data, automation, testability, and failure diagnosis.`
- Canonical URL: `https://saivamsikolla-qa.github.io/`
- Open Graph title: `Sai Vamsi Kolla | Senior SDET · AI Quality Engineer`
- Open Graph description: `Quality engineering for AI-agent behavior, APIs, microservices, and web automation, backed by realistic data and observable failure evidence.`
- Open Graph and Twitter image: `images/social-preview.jpg`
- Twitter card: `summary_large_image`
- JSON-LD: Person profile using only the public name, role, portfolio URL, portrait, email, location, GitHub, and LinkedIn details above.
