---
name: frontend-skill
description: This skill should be used when the task asks for a visually strong landing page, website, app UI, prototype, demo, dashboard, or front-end refactor where hierarchy, restraint, imagery, motion, and design-system consistency matter more than simply adding components.
---

# Frontend skill

Use this skill when output quality depends on art direction, hierarchy, restraint, imagery, motion, and consistent interaction patterns rather than raw component count.

Goal: produce interfaces that feel deliberate, premium, current, and production-ready. Default toward strong composition, clear visual anchors, restrained copy, rigorous spacing, and a small number of memorable interactions.

## Before building

Write three short planning statements before implementation when the task is design-led:

- visual thesis: define mood, material, density, and energy
- content plan: define hero, support, detail, and final action
- interaction thesis: define 2-3 motion ideas that affect presence or hierarchy

For product UI, replace marketing language with workspace language:

- identify the primary workspace
- identify navigation and secondary context
- identify the one accent action or state

## Beautiful defaults

- Start with composition, not components.
- Prefer one strong visual idea per section.
- Make the brand, product name, or workspace purpose obvious in the first screen.
- Keep copy short enough to scan quickly.
- Use spacing, scale, contrast, and cropping before adding borders, shadows, or cards.
- Limit the system to two typefaces and one accent color unless the product already has a stronger system.
- Default to cardless layouts; use cards only when the card is the interaction.
- Treat the first viewport as a poster for landing pages, not a document.
- Treat app surfaces as workspaces, not marketing pages.

## Hard rules

- Avoid generic SaaS card mosaics as the first impression.
- Avoid weak branding where removing the nav makes the page feel generic.
- Avoid flat, single-color backgrounds as the only visual idea on design-led pages.
- Avoid hero overlays such as floating badges, chips, promo stickers, or detached stats by default.
- Avoid split-screen hero layouts unless text sits on a calm, unified side.
- Avoid more than one dominant idea per section.
- Avoid filler copy and repeated mood statements.
- Avoid decorative motion with no hierarchy or affordance value.
- Avoid introducing new visual styles that conflict with the established design system.

## Landing pages and branded surfaces

Default sequence:

1. Hero: brand or product, promise, CTA, and one dominant visual
2. Support: one concrete feature, proof point, or offer
3. Detail: workflow, atmosphere, story, or product depth
4. Final CTA: convert interest into action

Hero guidance:

- Prefer full-bleed imagery or one dominant visual plane.
- Keep the first viewport lightweight: brand, one headline, one short support sentence, one CTA group, one dominant image.
- Keep the text column narrow and anchored in a calm part of the image.
- Keep all over-image text high contrast and easily tappable.
- If the image can be removed with no loss of impact, the visual anchor is too weak.

## Product UI and dashboards

Default to restrained app design:

- calm surface hierarchy
- strong typography and spacing
- few colors
- dense but readable information
- minimal chrome
- cards only when the card itself is the interaction

For apps, organize around:

- primary workspace
- navigation
- secondary context or inspector
- one clear accent for action or state

Prefer utility copy over marketing copy:

- write headings that say what the area is or what the user can do there
- explain scope, freshness, status, or decision value in one short sentence
- remove any section that does not help operate, monitor, or decide

## Motion

Use motion to create presence and hierarchy, not noise.

Ship 2-3 intentional motions when the task is visually led:

- one entrance sequence in the hero or primary screen
- one scroll-linked, sticky, or depth effect
- one hover, reveal, or layout transition that sharpens affordance

Motion rules:

- noticeable in a quick recording
- smooth on desktop and mobile
- fast and restrained
- consistent across the page
- removed if ornamental only

Prefer Framer Motion when the project already uses it or when animation is central to the experience.

## Design-system guidance

Establish or follow a clear design system early:

- define tokens for background, surface, primary text, muted text, and accent
- define typography roles for display, headline, body, and caption
- define panel, button, input, badge, and link treatments before scaling across pages
- preserve the established visual language when working inside an existing repository

For React projects, React + Tailwind is a strong default when no stack is mandated.

## Tooling and verification

Use browser automation, screenshots, or preview tools whenever available to verify:

- layout rhythm
- viewport behavior
- sticky and fixed elements
- contrast and readability
- motion quality
- spacing consistency

For implementation tasks, validate the result instead of assuming the first render is correct.

## Litmus checks

Run these checks before considering the work complete:

- Is the brand, product, or workspace unmistakable in the first screen?
- Is there one strong visual anchor?
- Can the page or screen be understood by scanning headings only?
- Does each section have one job?
- Are cards actually necessary?
- Does motion improve hierarchy or atmosphere?
- Would the design still feel premium after removing decorative shadows?

## CodeBuddy project usage

In this repository, use this skill to guide:

- page-level UI redesigns
- feature-panel visual unification
- design-token expansion
- component extraction for repeated visual patterns
- dashboard, workspace, and settings surface refinement

When the project already has a visual direction documented, follow the existing project documents first and use this skill as reinforcement rather than replacement.
