# Portfolio editorial content specification

This file is the editorial specification for the portfolio. It is not a build-time source of truth and does not generate `index.html`. Any content change must be reflected in both this file and `index.html`.

Last synchronized: December 2026.

## Editorial rules

- Present Sai as a quality engineer who designs systems, understands product risk, promotes testability, and communicates release confidence.
- Primary role: **Senior SDET · AI Quality Engineer**.
- Lead with AI systems and agentic testing. Support that focus with API and UI automation, testability, observability, failure diagnosis and release decisions.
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

1. Projects → `#building`
2. Experience → `#experience`
3. Expertise → `#expertise`
4. About → `#about`
5. Contact → `#contact`

Primary header action: View Resume (PDF) → `files/SaiVamsiKolla_Resume.pdf` in a new tab.

Secondary control: persisted light/dark theme toggle.

## Hero

Role:

> Senior SDET · AI Quality Engineer

Name and H1:

> Sai Vamsi Kolla

Supporting copy:

> I test AI agents and the services they rely on. I check whether agents follow instructions, use the right tools and handle missing data. I also investigate where automated scores disagree with human evaluations.

Primary CTA:

> View Resume (PDF)

Secondary CTA:

> Explore projects

Availability:

> Burnaby, BC, Canada. Canadian citizen. Eligible to apply for TN status for qualifying U.S. roles.

Professional links:

- GitHub: <https://github.com/SaiVamsiKolla-QA>
- LinkedIn: <https://www.linkedin.com/in/saivamsi-kolla/>
- Contact Sai Vamsi Kolla → `#contact`

## Evidence strip

- **8+ years:** In quality engineering
- **20 QA analysts:** Coordinated at HCLTech
- **40% to 5%:** Average gap between automated scores and human evaluations at HCLTech

No defect counts belong in this strip.

## Engineering projects

Both entries use the status **Active build** plus a concise maturity label.

### qa-agent

- **Maturity:** Evaluation baseline · April 2026
- **Problem:** Can an AI testing mentor explain the right concept?
- **Implemented:** I built a local testing mentor that retrieves ISTQB material before answering. My evaluation suite checks for key concepts, terminology and when the model should decline to answer.
- **Baseline finding:** In one baseline run, the model used the term “metamorphic testing” but described automated regression testing. A terminology check alone would have missed the error.
- **Evaluation example:** What did the model get right? Terminology → Used the expected term. Concept → Missed the relationship between a changed input and the expected output.
- **Technologies:** Python, pytest, ChromaDB, DeepEval
- **Repository:** <https://github.com/SaiVamsiKolla-QA/qa-agent>
- **Published results:** <https://github.com/SaiVamsiKolla-QA/qa-agent/blob/main/RESULTS.md>

### QA-MICROSERVICE-SKILLS

- **Maturity:** Runnable Orders example included
- **Problem:** What does a passing API test actually prove?
- **Implemented:** I put together reusable Codex skills for designing API checks, writing Playwright tests and reviewing what those tests verify.
- **Example:** The Orders example runs against a local service with synthetic data, isolated fixtures and cleanup.
- **Workflow:** Compare API contracts and select regression cases, turn approved cases into Playwright tests, then check assertions and investigate failures.
- **Technologies:** Codex, Playwright, JavaScript, Node.js
- **Repository:** <https://github.com/SaiVamsiKolla-QA/QA-MICROSERVICE-SKILLS>

## Experience

### AI Quality Engineer · mimik

**Vancouver · Mar 2026 to present**

I established the test strategy, automation architecture and release checks for an AI-powered digital health application at mimik.

- I’m developing LLM evaluations with Promptfoo and golden datasets to check response correctness, consistency and adherence to expected agent behavior.
- Built a Python framework with pytest and Schemathesis for contract and property-based testing across services, from HealthKit data ingestion to AI agent responses.
- Created reusable workflows with Claude Code and Codex to turn requirements and OpenAPI specifications into test strategies and automated checks.
- I’m building a Playwright and JavaScript API framework targeting 35 microservices.
- Worked with engineers and data scientists to validate model integration and investigate production issues. Reviewed open defects and test results for release sign-off.

### Test Lead · HCLTech · Client: Meta

**Vancouver · Aug 2025 to Feb 2026**

Led testing for AI-assisted checkout across iOS, Android and Shopify, checking autonomous agent behavior and investigating checkout failures.

- Compared automated scores with human evaluations and investigated discrepancies, helping reduce the average accuracy gap from 40% to 5%.
- Coordinated 20 QA analysts across a distributed team and prioritized daily testing by risk and capacity.
- Designed and reviewed end-to-end checkout tests and worked with developers to trace failures to their source.

### Claims QA Lead · Peace Hills General Insurance

**Edmonton · Nov 2022 to Jul 2025**

Led test planning for Guidewire ClaimCenter integrations with PolicyCenter, BillingCenter, Unit4 payments and external vendors.

- Managed a team of 20 QA professionals across Canada and India.
- Verified that policy and claims data stayed consistent across systems and customer portals.
- Built and maintained a Python, Selenium and Behave suite that cut regression execution time by 10%.

### Earlier experience

- **QA Analyst · TELUS · Sep 2021 to Nov 2022 · Edmonton:** Ran system integration and A/B tests across 12 Agile sprints and reduced automated regression time by 30%.
- **Software Engineer, QA · Accenture · Mar 2016 to Aug 2019 · India:** Led QA for three Bank of America migration projects, combining Selenium UI automation in Java with API tests and SQL checks.

## What I engineer

Section heading:

> What I engineer

Introduction:

> I test the agent’s decisions, the services it calls and the result the user sees.

### AI agents and LLM evaluation

Plain-language explanation:

> A request can have several valid answers. I compare agent behavior with the user’s intent and review cases where automated checks and human reviewers disagree.

Evidence areas:

- User intent and expected behavior
- Tool-use validation
- Response correctness and consistency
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

## Quality-engineering approach

Section heading:

> How I test an AI agent

Introduction:

> Take a request the agent can answer only by calling a service. What should happen if the service returns incomplete data?

1. **Define the expected outcome:** Decide what the agent can answer, what it needs to verify and when it should ask for clarification.
2. **Vary the inputs:** Start with a complete response. Then remove a required field, introduce conflicting values or simulate a service failure.
3. **Check the action and the answer:** Compare the tool call with the API contract. Check that the final answer stays within what the returned data supports.
4. **Trace the failure:** Use logs and traces to distinguish an incorrect tool call from a service error or an unsupported conclusion. Explain the remaining release risk.

## Credentials

### Certifications

- ISTQB Advanced Test Automation Engineer, June 2025, CT-TAE
- AWS Certified AI Practitioner, 2024, Early adopter
- Guidewire Certified Associate, 2024, Insurance Suite Analyst
- ISTQB Certified Tester, 2018, Foundation level (CTFL)

### Education

- Master of Science, Internetworking Technologies, University of Alberta, 2021
- Bachelor of Technology, Information Technology, GITAM University, 2015

## About

> I moved from India to Canada in 2019 for my master’s degree and progressed from dishwasher to front supervisor while studying.

> That experience strengthened the adaptability, ownership, calm coordination and persistence I now bring to quality engineering and technical leadership.

## Contact call to action

Heading:

> Get in touch

Supporting copy:

> Burnaby, BC, Canada

Primary action:

- [saivamsikolla@gmail.com](mailto:saivamsikolla@gmail.com) with the accessible name “Email Sai at saivamsikolla@gmail.com”

Supporting links:

- LinkedIn: <https://www.linkedin.com/in/saivamsi-kolla/>
- GitHub: <https://github.com/SaiVamsiKolla-QA>
- Resume: `files/SaiVamsiKolla_Resume.pdf`

Location and availability:

- **Location:** Burnaby, BC
- **Availability:** Canada and US opportunities

## Footer

- Sai Vamsi Kolla
- Senior SDET · AI Quality Engineer
- “Static, lightweight, and designed for testability.”
- Back-to-top anchor

## Metadata

- Page title: `Sai Vamsi Kolla | Senior SDET · AI Quality Engineer`
- Meta description: `Sai Vamsi Kolla, Senior SDET and AI Quality Engineer specializing in AI systems, agentic testing, LLM evaluation and API automation.`
- Canonical URL: `https://saivamsikolla-qa.github.io/`
- Open Graph title: `Sai Vamsi Kolla | Senior SDET · AI Quality Engineer`
- Open Graph and Twitter description: `How I test AI agents, compare automated scores with human evaluations and trace failures across APIs and services.`
- Open Graph and Twitter image: `images/social-preview.jpg`
- Twitter card: `summary_large_image`
- JSON-LD: Person profile using only the public name, role, portfolio URL, portrait, email, location, GitHub, and LinkedIn details above.
