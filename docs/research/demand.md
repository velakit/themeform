# Demand track: what people ask for in theming, palettes, dark mode, contrast and tokens

Date: 2026-12-22. Raw captures are in `demand/raw/`.

## 0. Verdict

- The problem is real. In State of CSS 2026 the top two colour pain points are accessibility (152 answers) and theming (138).
- The loudest specific complaint is not "make a palette". It is **"I gave you my brand colour and you changed it, or made it unreadable."** The best evidence is Angular Material M3.
- Demand for *this shape of product* (config-file CLI, own ontology, build-time) is weak to absent in what I found. Visible enthusiasm goes to visual editors (tweakcn, 10,666 stars). The closest code-first equivalents have almost no visible following: hextimator 9 stars, @sveltopia/colors 0 stars.
- Three positions need changing:
  - **C**, own ontology as the headline: no demand found.
  - **F**, silent auto-contrast: people revolt when it overrides a designer's choice.
  - **B**, flipped scale as a selling point: contested, and nobody asks for it by name.
- **D** (source stays exact) is the strongest position. Lead with it.

## 1. Method and labels

- VERIFIED = I read the thread, API response or page data directly. DOCUMENTED = page read through a summarising fetcher, or a project README claim I did not run. INFERRED = my interpretation.
- GitHub counts: "r" = reactions on the opening post, "u" = discussion upvotes (the author's own counts as 1), "c" = comments. HN's API does not expose comment scores, so HN comments have none.
- **Reddit blocked automated access. I did not work around it**, so r/shadcn, r/reactjs, r/webdev and r/DesignSystems are absent. This is the largest hole.
- Product Hunt was readable but mostly congratulations. Stack Overflow gave little for shadcn and more for Angular Material.
- Not covered: Discord, X, Figma forum, YouTube, interviews. No one was asked whether they would use this product.
- npm downloads include CI and transitive installs. Treat them as presence, not demand.

## 2. Evidence

### 2a. Real users

**Brand colour altered or lost**

| # | Date | Quote | Signal | Source |
|---|---|---|---|---|
| 1 | 2024-12-13 | "The fact that you cannot provide exact colors to an M3 theme is a deal breaker for me." | 18r on issue, 5 on comment | [angular/components 30167](https://github.com/angular/components/issues/30167) |
| 2 | 2025-06-19 | "All My Clients are raging about this theme change" | same thread | same |
| 3 | 2025-06-23 | "Did no one though about enterprise applications which has it's own design system and colors" | 1 | same |
| 4 | 2025-01-07 | "our customers want at least a toolbar with their brand color" | 0 | same |
| 5 | 2025-12-12 | "Brand-driven teams rely on exact CI tones" | 17r, open | [angular/components 32526](https://github.com/angular/components/issues/32526) |
| 6 | 2026-06-08 | "A company's brand guidelines are not negotiable." | 0 | same |
| 7 | 2023-02-16 | "Is it possible to fix the PRIMARY color without changing it?" | 0r, 11c | [material-color-utilities 77](https://github.com/material-foundation/material-color-utilities/issues/77) |
| 8 | 2023-12-15 | "Most of the time, generated color palette doesn't include the original color." | 4r, open | [MCU 135](https://github.com/material-foundation/material-color-utilities/issues/135) |
| 9 | 2023-10-30 | "What is the point of adding the key color if is then not in the palette. Can't use the tool until this is solved" | 6r on issue (most-reacted in repo), open | [adobe/leonardo 204](https://github.com/adobe/leonardo/issues/204) |
| 10 | 2023-05-15 | "I need to use these specific colours, but all tools so far generate the gradient only from one colour" | 5u, 0c | [tailwindcss 11232](https://github.com/tailwindlabs/tailwindcss/discussions/11232) |

**Contrast fails, in kits and generators**

| # | Date | Quote | Signal | Source |
|---|---|---|---|---|
| 11 | 2023-05-03 | "In dark mode, destructive color lacks contrast when used to style text" | 21r | [shadcn 281](https://github.com/shadcn-ui/ui/issues/281) |
| 12 | 2023-08-10 | "Destructive text with dark & yellow theme is barely readable" | 4r | [shadcn 1168](https://github.com/shadcn-ui/ui/issues/1168) |
| 13 | 2026-09-08 | "This accessibility issue never went away." (muted text, 4.34:1) | 1r | [shadcn 8088](https://github.com/shadcn-ui/ui/issues/8088) |
| 14 | 2026-10-29 | Destructive button 3.97:1, 3.31:1 on hover (tint at 10% and 20% alpha) | 0r | [shadcn 12518](https://github.com/shadcn-ui/ui/issues/12518) |
| 15 | 2026-10-29 | Default focus ring (`ring-ring/50`) under 3:1 in both modes | 0r | [shadcn 12521](https://github.com/shadcn-ui/ui/issues/12521) |
| 16 | 2024-04-21 | On a generator: "In official themes, the primary foreground color would vary to ensure an enough contrast" (theirs did not) | 7u, top comment | [shadcn 1884](https://github.com/shadcn-ui/ui/discussions/1884) |
| 17 | 2026-10-26 | "using Chakra UI should not require overriding the defaults to meet minimum accessibility standards." | 1u | [chakra 11010](https://github.com/chakra-ui/chakra-ui/discussions/11010) |
| 18 | 2024-02-28 | Radix yellow, amber, orange miss the promised 4.5:1 | 9r, open | [radix colors 42](https://github.com/radix-ui/colors/issues/42) |
| 19 | 2024-09-20 | "its not meeting the minium AA 4.5:1 contrast ... how to fix this in the entire theme?" | 3r, open since 2021 | [ant-design 28760](https://github.com/ant-design/ant-design/issues/28760) |
| 20 | 2022-10-29 | "I didn't need to look at the WCAG numbers to notice that some of the foregrounds and backgrounds don't match well." | 3r on issue | [daisyui 1174](https://github.com/saadeghi/daisyui/issues/1174) |
| 21 | 2024-10-27 | "I was almost always getting handed brand style guides that were missing thought into accessible colors pairs and lacked tints/shades" (the author builds a palette tool) | n/a | [HN 41966188](https://news.ycombinator.com/item?id=41966188) |

**Too much contrast automation**

| # | Date | Quote | Signal | Source |
|---|---|---|---|---|
| 22 | 2022-12-19 | Library began choosing black button text over the user's white: "breaking all my product styles" | **80r, 62c** (13 on comment) | [angular/components 26056](https://github.com/angular/components/issues/26056) |
| 23 | 2024-02-03 | After GitHub's WCAG-based badge text: "Many users reported this was harder to read" | n/a | [HN 39236577](https://news.ycombinator.com/item?id=39236577) |
| 24 | 2026-12-13 | Mantine maintainer, on a failing pair: "I consider the current color to look better than what you propose, it is not planned to be changed." | 0r | [mantine 9624](https://github.com/mantinedev/mantine/issues/9624) |

**Generating a theme or palette**

| # | Date | Quote | Signal | Source |
|---|---|---|---|---|
| 25 | 2022-03-16 | "given a single color (say step 9) you could generate the rest of the steps?" | 29r, most-reacted of the repo's issues I found | [radix colors 20](https://github.com/radix-ui/colors/issues/20) |
| 26 | 2024-09-13 | "instead of manually going to the custom colors tool and copying ... generate them dynamically" | 2r | [radix colors 47](https://github.com/radix-ui/colors/issues/47) |
| 27 | 2024-05-16 | "auto-generate themes with a wider range of colors, something akin to what RadixUI does" | 2u | [shadcn 3755](https://github.com/shadcn-ui/ui/discussions/3755) |
| 28 | 2025-10-25 | "I spent some time attempting to 'derive' a theme given a primary and secondary color, but realized my color theory wasn't strong enough" | n/a | [HN 45706671](https://news.ycombinator.com/item?id=45706671) |
| 29 | 2023-03-04 | "that seems like a lot, I would just want the theme to work" | 2r | [MCU 87](https://github.com/material-foundation/material-color-utilities/issues/87) |
| 30 | 2024-07-25 | "I'm walking blind whenever I'm making any design decisions." | 1u | [shadcn 4405](https://github.com/shadcn-ui/ui/discussions/4405) |
| 31 | 2026-05-16 | Spartan: "Is there a tool that can generate a custom theme?" | 1u | [spartan 1359](https://github.com/spartan-ng/spartan/discussions/1359) |

On #31, the maintainers replied that they are preparing their own create page.

**Dark mode**

| # | Date | Quote | Signal | Source |
|---|---|---|---|---|
| 32 | 2021-04-20 | "use the same contrast ratios for light and dark theme" | 9u | [tailwindcss 4130](https://github.com/tailwindlabs/tailwindcss/discussions/4130) |
| 33 | 2023-01-08 | Adam Wathan: single-swap dark mode is "seductive but not as practical as you expect. Tons of situations where you end up swapping the same color in light mode for two different colors in dark mode" | 4u | [tailwindcss 10274](https://github.com/tailwindlabs/tailwindcss/discussions/10274) |
| 34 | 2021-02-14 | Tailwind team: "you likely don't always want to just 'swap' or invert colors" | 1u | [tailwindcss 3583](https://github.com/tailwindlabs/tailwindcss/discussions/3583) |
| 35 | 2026-01-13 | "having a inverted palette could be really useful ... as a *starting point*" | n/a | [tailwindcss 4130](https://github.com/tailwindlabs/tailwindcss/discussions/4130) |
| 36 | 2021-12-29 | Radix's flipping scale: "I like to sometimes mix light and dark themes, which is hard to do" | 4r on issue | [radix colors 11](https://github.com/radix-ui/colors/issues/11) |
| 37 | 2023-12-23 | "create some custom colors and make them work in both light and dark themes" | 6u | [shadcn 2151](https://github.com/shadcn-ui/ui/discussions/2151) |

**Tenant and runtime theming**

| # | Date | Quote | Signal | Source |
|---|---|---|---|---|
| 38 | 2024-04-05 | "I would like my clients to be able to pick their exact brand color which would be used to generate the color palette" | 2u | [radix themes 441](https://github.com/radix-ui/themes/discussions/441) |
| 39 | 2025-11-06 | "load the theme from external remote database" | 1u; same author also asked Tailwind | [shadcn 8725](https://github.com/shadcn-ui/ui/discussions/8725) |
| 40 | 2025-11-22 | "embed the tweakcn editor into your app so your users can customize" | **13r, tweakcn's top issue** | [tweakcn 241](https://github.com/jnsahaj/tweakcn/issues/241) |
| 41 | 2026-06-09 | "the possibility to generate palettes via an API ... my customers can generate their own themes" | 0 | [angular/components 32526](https://github.com/angular/components/issues/32526) |
| 42 | 2026-08-25 | Spartan RFC names "Multi-tenant theming" as the first motivation | 2r | [spartan 1713](https://github.com/spartan-ng/spartan/issues/1713) |
| 43 | 2026-01-06 | Tallyfy CEO: "Do not let users pick colors that break readability." | n/a | [tallyfy.com](https://tallyfy.com/engineering-css-branding/) (DOCUMENTED) |

**Tokens: shape, references, gaps**

| # | Date | Quote | Signal | Source |
|---|---|---|---|---|
| 44 | 2026-09-04 | "I love that shadcn's token set is deliberately small ... But a small set only works if each token means one thing." 14 places change token identity between modes | 2r; shadcn replied "We can fix it now" | [shadcn 11763](https://github.com/shadcn-ui/ui/issues/11763) |
| 45 | 2025-12-08 | Asks for built-in info/warning/success: "in the interest of beautiful defaults" | 5u | [shadcn 8986](https://github.com/shadcn-ui/ui/discussions/8986) |
| 46 | 2018-06-22 | Extra colours beyond primary/accent/warn | **88r**, 27c | [angular/components 11888](https://github.com/angular/components/issues/11888) |
| 47 | 2024-10-23 | Generator leaves sidebar colours behind | 6r; maintainer reply 25r | [shadcn 5520](https://github.com/shadcn-ui/ui/issues/5520) |
| 48 | 2023-03-22 | Figma: customers' two needs are "Token aliasing" and "Theming" | **36r, 60c** | [DTCG 210](https://github.com/design-tokens/community-group/issues/210) |
| 49 | 2024-10-28 | Output `light-dark(var(--...), var(--...))` | 10r, open | [style-dictionary 1377](https://github.com/style-dictionary/style-dictionary/issues/1377) |
| 50 | 2025-07-02 | Export theme CSS as tokens for Figma / Tokens Studio | 2r | [tweakcn 142](https://github.com/jnsahaj/tweakcn/issues/142) |

**Regeneration and edits**

| # | Date | Quote | Signal | Source |
|---|---|---|---|---|
| 51 | 2023-12-01 | `init` "will overwrite existing configurations"; "Is it possible to ... merge" | 7r | [shadcn 2030](https://github.com/shadcn-ui/ui/issues/2030) |
| 52 | 2023-11-07 | How to customise components and still update them | **34u**, 8c, still active 2026-09 | [shadcn 1907](https://github.com/shadcn-ui/ui/discussions/1907) |
| 53 | 2026-06-19 | "can we change the shadcn preset without breaking the theme?" | 1r | [tweakcn 283](https://github.com/jnsahaj/tweakcn/issues/283) |

**AI output, sameness, scepticism**

| # | Date | Quote | Source |
|---|---|---|---|
| 54 | 2025-10-24 | AI tools "are really just using the out of the box CSS from shadcn that's why everything looks the same" | [HN 45696099](https://news.ycombinator.com/item?id=45696099) |
| 55 | 2025-03-12 | "they understand contrast if prompted directly, but ... they'll tend to still end up making poor contrast choices" | [HN 43346628](https://news.ycombinator.com/item?id=43346628) |
| 56 | 2026-02-10 | "Design systems are imaginary." (post also plugs a tool) | [HN 46957026](https://news.ycombinator.com/item?id=46957026) |
| 57 | 2025-10-25 | "I don't find changing only the colors of components particularly valuable" | [HN 45707051](https://news.ycombinator.com/item?id=45707051) |
| 58 | 2024-12-18 | "you can't sell 'CSS variables', so they try to make it sound as complex as possible" | [HN 42449675](https://news.ycombinator.com/item?id=42449675) |
| 59 | 2024-12-18 | "I struggle to see the value outside of whitelabel products" | [HN 42451418](https://news.ycombinator.com/item?id=42451418) |
| 60 | 2024-12-18 | "an exercise that's done extremely rarely ... the ROI is perceived to be low" | [HN 42448722](https://news.ycombinator.com/item?id=42448722) |
| 61 | 2024-12-18 | For: "the killer feature is being able to build the UI once with design tokens and then transform it radically" (media company, several brands) | [HN 42448474](https://news.ycombinator.com/item?id=42448474) |
| 62 | 2026-04-25 | Everything in DESIGN.md "is already codified in my actual themes configs" | [HN 47898655](https://news.ycombinator.com/item?id=47898655) |

**WCAG or APCA**

| # | Date | Quote | Source |
|---|---|---|---|
| 63 | 2026-11-22 | Self-described former Figma design-systems lead: "If you have to be compliant that's fine, but in that case use a combination of WCAG 2.1 AND APCA." | [HN 50604082](https://news.ycombinator.com/item?id=50604082) |
| 64 | 2025-08-25 | "you really shouldn't use WCAG for dark themes" (palette-tool author) | [HN 45011391](https://news.ycombinator.com/item?id=45011391) |
| 65 | 2024-02-08 | Pushback on Radix using APCA only: asks for a homepage disclaimer that it is not WCAG-based | [radix colors 41](https://github.com/radix-ui/colors/issues/41) |
| 66 | 2024-02-13 | Radix maintainer: people "already came to us with this construct of the WCAG compliance having a monopoly" | same |

### 2b. Surveys and measurements

- **State of CSS 2026** (5,506 respondents), free-text colour pain points: Accessibility 152, Theming 138, Cognitive overload 97, Browser vendor issues 81, Wide gamut 80, Color manipulation 74, Custom properties 40, Contrast algorithms 13, Design systems 11. The chart footer reads 573 and 12%, which I take as respondents to that question. VERIFIED from page data: [source](https://2026.stateofcss.com/en-US/pain-points/).
- The survey write-up says contrast is hard to keep in "dark/light themes, user-selected colors, gradients". DOCUMENTED: [Brosset, 2026-08-07](https://patrickbrosset.com/articles/2026-08-07-state-of-css-2026/).
- **State of CSS 2025**: Theming 47, Contrast 40, top two of 417 answering. DOCUMENTED: [source](https://2025.stateofcss.com/en-US/features/).
- **WebAIM Million 2026**: low-contrast text on 83.9% of home pages, up from 79.1%; 34 instances per page. DOCUMENTED: [source](https://webaim.org/projects/million/). This shows the problem is common, not that owners care.
- **zeroheight 2025** (294 respondents): 84% include tokens, up from 56%, and tokens are the area they are *most satisfied* with. DOCUMENTED: [source](https://zeroheight.com/how-we-document). That weakens any pitch to design-system teams.
- **zeroheight 2026** (147 respondents): 3 in 5 teams lacked people. DOCUMENTED: [source](https://report.zeroheight.com/).

### 2c. Observed behaviour (checked 2026-12-22, VERIFIED)

| Project | Stars | npm, last month |
|---|---|---|
| tweakcn (visual editor) | 10,666 | web app, not comparable |
| google-labs-code/design.md (agent-facing spec + lint) | 30,181 | 1,963,779 |
| @shadcn/lint (created 2026-09-14) | not checked | 20,314,302 |
| radix-ui/colors (fixed palettes) | 1,781 | 20,996,034 |
| material-color-utilities | 2,333 | 3,810,825 |
| adobe/leonardo (contrast-first) | 2,227 | 113,014 |
| hextimator (hex to accessible light/dark theme) | 9 | 9,558 |
| @sveltopia/colors (CLI) | 0 | 85 |

Launches: "Tailwind color palette generator" got 497 points on HN in 2024 ([link](https://news.ycombinator.com/item?id=39227831)) and a shadcn theme editor 136 in 2025 ([link](https://news.ycombinator.com/item?id=45706487)). Most later palette or theme launches I found got 1 to 7 points. That could be saturation or poor launches.

### 2d. Vendor marketing, kept apart

- AI-ignores-your-tokens posts by [GliaKit](https://dev.to/dejan_veljanoski/your-ai-coding-tools-are-ignoring-your-design-system-heres-how-i-fixed-it-161j) and [OTF](https://dev.to/davekurian/design-tokens-as-ai-guardrails-keeping-ai-generated-screens-on-brand-59n9) had 0 reactions and 0 comments; [a Figma-plugin author's](https://dev.to/karthikeyan_sridhar_ecc11/my-ai-agent-guesses-design-tokens-repeatedly-mcp-doesnt-fix-it-either-570m) had 7 and 0.
- The [adaptive dark mode proposal](https://github.com/shadcn-ui/ui/discussions/11559) (2026-08-19) describes the problem well but promotes its author's registry. 1u, 0 replies.

## 3. Needs, ranked (INFERRED from section 2)

| Rank | Need | Who | Today | Satisfaction | Frequency / intensity |
|---|---|---|---|---|---|
| 1 | Keep my exact brand colour and still get a usable theme | Product teams with a brand, agencies | Override tokens by hand, patch schematics, leave the generator | Very low | High / **highest** |
| 2 | Readable pairs in every state and both modes | Product teams, teams facing audits | Per-token patches, checker tools, bug reports that sit open | Low | **Highest** / medium |
| 3 | A complete theme from one or two colours | Solo devs, small teams | tweakcn, Radix custom page, copy-paste | Medium | High / medium |
| 4 | Theme from a colour I do not control (tenant, end user) | White-label SaaS, site builders | DIY variables plus brightness check | Low | Low-medium / high |
| 5 | Status and extra named colours that match | Product teams | Hand-add variables | Low-medium | Medium / medium |
| 6 | Change a theme later without losing edits | shadcn and Spartan users | Diffs, patches, wrappers, AI merge | Low | Medium / medium; mostly about components, not colours |
| 7 | One source for modes, brands and Figma | Design-system teams | Tokens Studio, Style Dictionary, Figma variables | Medium-high | Medium / medium |
| 8 | Agents that respect tokens | AI-assisted builders | @shadcn/lint, DESIGN.md, rules files | Improving fast | Medium / medium; user evidence thin |
| 9 | Not looking generic | AI-assisted builders | Theme galleries, prompts | Low | Medium / low; colour alone does not fix it |

## 4. Positions tested

| Question | Finding | Confidence |
|---|---|---|
| CLI or visual editor? | **Visual editor for discovery**, by a wide margin. Code/API wanted by a smaller group for repeatability and tenants (#26, #41). A CLI without a preview goes against the evidence. | High on editor, medium on API |
| Is automatic contrast a felt pain? | Failing contrast is felt. *Automation* is less clearly wanted. Kit bugs draw modest reactions (21 at most here); taking control away drew 80. People want correct defaults plus the last word. | Medium-high |
| WCAG or APCA? | WCAG 2.2 AA must be the gate, because audits use it. Experts attack WCAG-only, most of all in dark mode. Report APCA as a second check; do not claim it as conformance. Few ordinary users raise it (13 answers in 2026). | High |
| Do they care about var() references? | Design-system teams do (#48, #49). I found **no solo or shadcn user asking for it**. Useful hygiene, poor headline. | Medium; absence is weak evidence |
| Own ontology or correct shadcn variables? | **Correct shadcn variables.** Praise for the small set (#44), requests to extend it (#45, #47). Found nobody asking for another vocabulary. Keep the ontology internal. | Medium-high |
| Runtime / multi-tenant? | Real and underserved; the only segment even sceptics accept (#59). Volume is low. The brief leaves it out. | Medium |
| Figma round trip? | Wanted by design-system teams, already served by large tools. One-way DTCG export looks enough. Skip round trip. | Medium |
| Safe regeneration? | Strong for components (34u), light for theme files (7r, 1r). Write only to an owned, separate file. | Medium |
| Agents misusing tokens? | Real, but incumbents moved. @shadcn/lint states it does not cover contrast per [this review](https://alexop.dev/posts/enforce-tailwind-design-system-shadcn-lint/); design.md's lint **does** check component pairs at 4.5:1 per its [README](https://github.com/google-labs-code/design.md). | Medium |
| Generic AI/shadcn look? | Loud complaint, wrong lever: people blame layout, components and type as much as colour (#57). Do not promise it. | Medium-high |
| Flipped or fixed scale? | Split. For: 9u request, use as a "starting point". Against: Tailwind's maintainers, and Radix users needing non-flipping colour. Wathan's point is a direct test for B: one light token may need two dark values. Semantic tokens must be free to pick different steps per mode, and a static, non-flipping escape hatch is needed. | Medium |

### Per lettered position

- **A** (colours first): fine as scope, but #57 and radius/font requests mean "colour only" will be read as thin.
- **B**: independent light and dark generation is supported. The numbering story ("how much colour was mixed in") has no user echo. Implementation detail.
- **C**: not supported as a user-facing feature.
- **D**: strongly supported. The hard case is light brand colours: "`text-primary` rarely works for yellow brand colors" ([MCU 77](https://github.com/material-foundation/material-color-utilities/issues/77)). Exact fill, separate text colour is the right answer.
- **E** (neutral/balanced/expressive): no evidence either way.
- **F**: change "fail" and "auto-resolve" to "resolve, show what changed and why, let me override". Mantine and daisyUI maintainers refusing fixes on taste shows it is not settled.
- **G** (adapters know real usage and alpha): well supported and under-sold. #14, #15 and #44 are precisely alpha tints and mode-swapped tokens that a name map misses.
- **H** (TS config): no demand found. The nearest request is generation by code (#26, #41).

### Correction to the brief's claims

"No one offers a zero-config, contrast-resolved, reference-preserving CLI" looks weaker than stated. **hextimator** (created 2026-03-04) describes itself as one brand colour in, light/dark semantic roles out, WCAG AAA by default, optional CLI, for multi-tenant apps ([README](https://github.com/fgrgic/hextimator), DOCUMENTED, not run). I did not check whether it preserves references or the exact source colour. It should be tested by the competitors track.

## 5. Gaps and unsupported items

**Wanted, missing from the brief**
1. A visual preview, or at least a before/after report.
2. Runtime or API generation for tenant colours, with a policy for impossible inputs such as white or pale yellow.
3. Pure function export alongside the CLI, so product code can call it.
4. Sidebar and chart tokens: generators leave the sidebar behind (#47); charts INFERRED.
5. Contrast checks on hover, focus rings, alpha tints and nested surfaces, not just resting pairs.
6. Fixing an existing theme, rather than generating a new one. Most contrast complaints come from people who already have a theme. INFERRED.
7. A static colour that does not flip (#36).
8. Angular Material output. The strongest brand-colour pain is there, not in Spartan.
9. `light-dark()` output (#49).

**In the brief, no demand found**
- Own semantic ontology as a feature. Mixing-based numbering. Neutral/balanced/expressive presets. TS config as source of truth. Docs plus agent skill as a differentiator (only maker-side evidence).
- Spartan support: one request, 1 upvote, and the maintainers plan their own. A useful first adapter, not a market.

## 6. Bias and confidence

- GitHub over-represents people already using a kit and hitting a bug. Silent, satisfied users are invisible.
- HN skews senior and sceptical. One palette-tool author appears repeatedly; I counted him as one interested voice.
- Searches were built from the brief's vocabulary, which favours finding its topics.
- Most shadcn threads have under 10 reactions; the kit has 131,340 stars. For most users this is mild.
- State of CSS respondents skew male, Western and CSS-enthusiast.
- Several 2026 issue comments read as AI-written answers or promotion. I excluded those I recognised.
- Reddit's absence most affects the "generic look", solo-dev and AI-builder findings.

Overall: needs 1 and 2 **high**; 3 and 5 **medium-high**; 4, 6, 7 **medium**; 8 and 9 **low-medium**. Willingness to adopt this product: **unknown**. No source tests it.

## 7. Sharpest target and problem

**Target:** a front-end lead on a small product team without a design-system team, who has a fixed brand colour and a kit already chosen (shadcn first), and has to ship light and dark mode that pass an accessibility check.

**Problem statement:** "Our brand colour is fixed. Every generator either changes it or gives me unreadable buttons, text and focus rings in one of the modes, and I end up patching variables by hand."

**Promise the evidence supports:** your exact brand colour, correct variables for the kit you already use, every real pair checked in both modes, and a report of what was adjusted.

**Runner-up:** white-label SaaS. Higher intensity, repeat use, clearer reason to pay. Smaller visible volume, and it needs a runtime API. I would interview this group before choosing.

### Best argument that nobody would adopt it

Theming is a one-off, roughly once per project. tweakcn already does it free, visually, in minutes, and an agent will write or fix the variables on request. The kits are closing their own gaps, and Google's DESIGN.md already lints contrast. The people who care enough about tokens to want a config-driven pipeline already have one and report being satisfied with it. The closest existing products have 9 and 0 stars. A build-time dependency with its own vocabulary asks for lasting commitment to solve a problem felt for one afternoon.

**What would counter it:** recurring use (tenants, CI contrast checks on the real theme, kit upgrades), or a result visibly better than tweakcn or an agent on hard colours such as yellow, orange and cyan.

### Cheap tests before building
1. Run 10 hard brand colours through tweakcn, hextimator, Radix custom and a coding agent. Count failing pairs *as the kit really uses them*. If the agent passes, stop.
2. Publish a read-only checker that takes a `globals.css` and reports failures, and watch whether people come back.
3. Interview 5 white-label teams and 5 brand-constrained product teams. Search Reddit by hand first.
