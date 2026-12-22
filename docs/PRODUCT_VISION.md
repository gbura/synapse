# SYNAPSE product vision

**Explore knowledge as a universe.** Help people see how ideas fit together, understand why two topics are connected, and decide what to explore next.

This document records the direction agreed after v0.8.0. The audience, benefits and reasons to return below are hypotheses to test. No user research results are claimed.

## Why someone might open SYNAPSE

Imagine a learner who keeps hearing that neural networks require mathematics. They know the names of both subjects but have no idea where to start. A useful first visit would give them a specific bridge between the two and a reason to follow it.

The local graph already supports this route through related topics.

| Step                                      | What the learner should understand                                          |
| ----------------------------------------- | --------------------------------------------------------------------------- |
| Mathematics → Linear Algebra              | Linear algebra is a branch of mathematics.                                  |
| Linear Algebra → Neural Networks          | Neural networks use operations on vectors and matrices to transform inputs. |
| Neural Networks → Artificial Intelligence | Neural networks are one family of methods used in AI.                       |

Today a visitor can follow these links manually. A future path finder could show the route and explain each step. Preserve relationship direction when following an edge backwards. A short route through a graph does not establish a good learning order.

The distinctive benefit to test is **keeping the surrounding context visible while following an explanation**. A learner can see where a topic sits, choose between neighboring ideas, and retrace a detour. For a quick definition, search and the topic panel should work without requiring skill with a 3D camera.

## Who might come back

| Candidate audience               | First useful outcome                                                | Reason to return worth testing                    |
| -------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------- |
| Curious visitor                  | Discover an unexpected connection and explain it in their own words | Follow another branch from a saved question       |
| Student or self-directed learner | Identify a prerequisite and understand why it matters               | Resume a learning path and check progress         |
| Teacher or explainer             | Find a clear sequence of examples with sources                      | Reopen a collection and share a route with others |

Start with curious visitors and independent learners. A first visit should work without an account. Test whether people want to save or resume a route before investing in profiles and personalized recommendations.

## What to preserve and what to redesign

- Preserve the current node appearance, glow, rings, spatial graph and cinematic navigation. The 3D scene is central to the product identity.
- Redesign the interface as a whole. Start with search, navigation and the topic panel together. Keep the current search logic and selection history working through the redesign.
- Make the selected topic, the meaning of its connections and the way back easy to find. Keep decorative structures visually distinct from factual relationships.
- Support keyboard, touch, readable contrast and reduced motion. Give each task a text-based route through search and related topics. Test narrow screens and landscape layouts.
- Establish shared typography, spacing, colors, icons, focus states and motion rules. Cover empty results, loading, errors and recovery. Keep overlays clear of the focused topic.
- Show where information comes from. Distinguish prerequisites, membership and weaker associations. Avoid implying that spatial proximity alone proves a relationship.

## First 30 seconds to prototype

1. **0–5 seconds.** A newcomer sees the graph, an obvious search entry point and an example question or starting topic.
2. **5–15 seconds.** They find Neural Networks by name and see a short explanation with related topics.
3. **15–30 seconds.** They follow the link to Linear Algebra, learn why it matters and can return to Neural Networks without getting lost.

These timings are design targets. Test them with new visitors before treating them as achievable.

## Product discovery comes next

Use v0.8.0 as a baseline. Observe a few first-time visitors on desktop and mobile before explaining the controls. Ask them to find Neural Networks, discover what mathematics it uses, explain the connection and return to their starting point. Then let them explore freely.

Record time to first useful topic, wrong turns, requests for help, successful returns and whether the visitor can explain the relationship accurately. Ask what they would want to revisit. A stated intention to return is weaker evidence than an actual repeat visit.

Compare the current experience with a prototype using the same topics and a simple text list. Check where the map improves understanding and where it slows people down. Use the findings to select a primary audience, prioritize user flows, sketch the interface and define acceptance criteria for the redesign. Record observations separately from assumptions.

## Candidate roadmap

Only v0.8.0 is implemented in this sequence. Later versions describe possible scope and order, subject to discovery and technical validation.

| Stage         | Candidate work                                                                              |
| ------------- | ------------------------------------------------------------------------------------------- |
| v0.8.0        | Local search, suggestions, category filtering, keyboard and graph navigation                |
| v0.8.1        | Product discovery, audience priorities and UX flows                                         |
| v0.8.2–v0.8.5 | Design system, global interface, search and topic panel redesign                            |
| v0.9          | Evaluate external sources, attribution and data quality                                     |
| v0.10–v0.11   | Expand neighborhoods on demand, group concepts and reveal detail with zoom                  |
| v0.12         | Explain paths between topics and compare concepts                                           |
| v0.13         | Bookmarks, collections and persistent exploration history                                   |
| v0.14–v0.15   | Guided learning, open discovery and optional personalization                                |
| v1.0          | Consider public release after usability, accessibility, data quality and performance checks |

Evaluate Wikidata, Wikipedia, OpenAlex and Wikimedia Commons against the chosen tasks. Keep source attribution and provenance with the data. Consider AI explanations only if readers can check their supporting sources. Backend, storage and AI choices remain open.

As the graph grows, load relevant neighborhoods and measure layout, picking and rendering costs before choosing workers, spatial indexing or GPU picking. Preserve the separation between Vue, the rendering engine and knowledge data.

**Decision rule for future features.** Name the user, the question they are trying to answer, and the observable improvement expected. If a feature adds visual complexity, check that people can still find a topic, understand a connection and get back.
