# Event ticket coupon refinement — 2026-10-19

Source visual truth: C:/Users/Deniz/Desktop/f717ebd6b753c4661b81da38bc8ab84b.jpg, attached coupon reference (displayed at 736 x 1041 pixels). The selected details are a thick colored coupon frame, rounded cream panels, uppercase condensed titles, a pale dashed tear-off seam, paired large notches and repeating small edge perforations. The existing event title, date label/value and time label/value remain the informational content.

Implementation: src/components/site/upcoming-events.tsx, src/components/site/upcoming-events.module.css, and the ticket font variable in src/app/[locale]/layout.tsx. Existing event descriptions, admission notes, CTAs, poster media and event-list layout are retained.

Palette mapping: longNights coral/cobalt; filmTherapy periwinkle/red; karaoke teal/coral; longTable ochre/olive; special plum. The event's stored eventType selects the palette; the special palette is also the default. Barlow Condensed 800 is self-hosted by next/font and scoped through --font-ticket; other typography is unchanged. Decorative stars use the installed icon library and are hidden from assistive technology. The coupon outline and cream panels are native component CSS. Reference illustrations and barcode content are outside the user-specified title/date/time content.

Implementation screenshot: not captured. The in-app browser was unavailable. The user explicitly selected "Implement without a browser preview" when asked about direct local browser verification. No Playwright browser check, browser screenshot, or visual comparison was performed for this iteration. Previous .local/ticket screenshots predate this change and do not verify it.

Viewport and density: not measured for this iteration. The implemented responsive rule moves the stub below the main panel at 1000 CSS px and narrower; this is code intent, not browser-verified behavior. Native implementation pixel dimensions, normalization, matching-state full-view comparison and focused-region comparison are unavailable.

Required fidelity surfaces:
- Fonts/typography: condensed uppercase Barlow Condensed 800 is configured; final glyph appearance, wrapping and fallback behavior are visually unverified.
- Spacing/layout rhythm: colored outer frame, cream panel insets, seam and notches are implemented; clipping, masking, panel balance and responsive spacing are visually unverified.
- Colors/tokens: all five event types have explicit frame/title tokens; visible palette accuracy and rendered contrast are unverified.
- Image quality/asset fidelity: existing event media is preserved. No raster illustration is added; stars use the existing icon library. Edge masks and panel surfaces require visual verification.
- Copy/content: server-rendered content retains one event title and labeled schedule values; the existing rendering tests pass.

Technical verification: production build, TypeScript, lint, and all 62 unit/integration tests passed. CSS parsing confirms five explicit event-type palettes. These checks are not a visual QA pass.

Findings: [P2 verification gap] Source-to-implementation comparison cannot be completed without an implementation capture. This is an unverified fidelity state, not a confirmed visual defect. The user chose implementation without browser preview; do not request browser permission again unless the user asks for visual verification.

Comparison history: the earlier cream/burgundy ticket was revised to the newly supplied coupon reference. No rendered comparison or post-fix capture exists for this iteration.

Implementation checklist: code and technical checks complete; browser comparison intentionally omitted under the user's explicit instruction. No sharing or deployment was requested or performed.

final result: blocked

---

# Menu category tabs design QA — 2026-10-17

Source visual truth: the latest attached `11.jpg` (`c:/Users/Deniz/Desktop/11.jpg`), showing muted labels, a fine baseline and a thicker underline under the active category. This new attachment replaces the earlier image with the same filename and supersedes the outlined design from `12.jpg`. The earlier `#BFA98D` accent preference is retained for the active underline.

Implementation: `src/components/site/menu-browser.tsx` and `src/components/site/menu.module.css`, available at `/menu` and `/en/menu`. Food icons follow the owner's mapping: Soup, Fence, Salad, Flame, Pizza and CakeSlice. Desktop shows icons above labels; mobile hides the visual labels while retaining localized accessible names and titles. The navigation uses six equal grid columns, with additional categories wrapping onto new rows and no horizontal scrolling. Drink categories have corresponding Lucide icons; custom categories use a food/drink fallback. Category anchor navigation and the selected state are retained. A ResizeObserver measures the sticky controls so section jumps clear the header even when categories wrap.

Implementation screenshot: unavailable. Browser discovery returns no connected browsers, so no rendered viewport, pixel dimensions, density normalization, full-view comparison or focused comparison is available. The target state is a selected category with its corresponding menu section reached through the link.

Required fidelity surfaces—typography, spacing, colors, asset quality and content—remain unverified against a rendered capture. Icons come from the installed Lucide library as explicitly requested; no image assets or custom SVG drawings were introduced. Existing menu content is retained. No visual pass is claimed from code or HTTP checks.

Technical verification: TypeScript and targeted lint passed; all 10 menu tests passed. Both language routes return HTTP 200 with all six requested food icons, six localized accessible link labels and one active category in server-rendered markup. CSS parsing passed. Browser click/scroll behavior, console errors, mobile rendering and screenshot comparison remain unverified.

Comparison history: the gray strip was first replaced by outlined tabs, then superseded by the latest underline reference with icon-over-label layout and mobile icon-only navigation. Rendered comparison remains blocked by the unavailable browser. Capture the category navigation at desktop and mobile sizes, compare the active underline with the latest reference, and verify icon layout, mobile fit and category jumps before marking visual QA passed. Earlier manifesto evidence below is historical and does not verify this change.

final result: blocked

---

# Manifesto section design QA

**Brand update — 2026-10-17:** The owner removed the background image. Page surfaces use the existing brand color; navigation and restaurant surfaces retain their configured marble treatment. The generated texture remains deleted. The comparisons below document the earlier reference-matching iteration.

Date: 2026-10-08

## Source and evidence

- Primary visual truth: the user's attached below-hero reference (original 2490 × 1017, displayed in chat at 2048 × 836), with the user's requested Dörtnal photograph and replacement Turkish text.
- Supporting source capture: `.reference/manifesto-reference.png`, Qissa's corresponding section at a 2490 × 1017 CSS viewport, deviceScaleFactor 1. The element capture is 2490 × 945; header chrome was hidden for a section-only comparison.
- Implementation: `.reference/manifesto-wide.png`, 2490 × 1013 at the same CSS width/density. The height follows the supplied screenshot's larger bottom space.
- Full comparison: `.reference/manifesto-comparison.png`. Source is on the left, implementation on the right; both are downsampled 50% without stretching. Blank lower space is padded only for alignment.
- Focused native-pixel typography comparison: `.reference/manifesto-type-comparison.png`, 780 × 580 source/implementation regions placed together.
- Additional evidence: `.reference/manifesto-desktop.png` (1440 CSS width), `.reference/manifesto-mobile.png` (390 CSS width), and `.reference/manifesto-english.png`.
- State: section scrolled into view; optimized photo decoded and fonts loaded. Both locale pages rendered with no browser page errors and no horizontal overflow.

## Comparison history

1. Initial full/focused comparisons found overly strong decorative speckles and heavier/looser text than the reference (P2). Reduced texture-layer opacity, loaded the existing Cormorant Garamond as a variable font, matched its 340 display weight, and matched Manrope body text at 20.48px / 1.6 leading.
2. The revised wide heading left a final-word widow (P2). Capped the desktop heading at 55px and balanced the text while retaining the owner's explicit logical line break.
3. Recaptured and compared the final layout and focused typography together with the source. The heading now forms three balanced desktop lines, and all copy remains visible. Mobile uses a stacked portrait image and text.

## Required fidelity surfaces

- **Fonts/typography:** Cormorant Garamond display and Manrope body match the reference families. Display weight and body leading are matched. The 55px display cap intentionally adapts the longer Turkish headline; mobile uses readable responsive sizes. No truncation or final-word widow at the target desktop size.
- **Spacing/layout:** centered 1410px grid; roughly 590 × 737 portrait image; 110px column gap; rounded 11px image corners; vertically centered copy. Padding follows the provided attachment. Mobile stacks the image above the copy without overflow.
- **Colors/tokens:** deep navy #0b1230, ivory heading, muted body text, restrained gold eyebrow, and subtle static decorative texture. No animation was added to this content section.
- **Image quality/assets:** real `dortnal_main_01.jpg` is used unchanged as the source, with responsive optimization and a 4:5 display crop preserving the facade and tables. The texture is a small raster asset; no CSS/SVG asset approximation was used.
- **Copy/content:** exact supplied Turkish headline and paragraph, including punctuation and logical line break; English translation and both image-alt strings live in i18n. The descriptive manifesto eyebrow replaces the reference's Qissa label. Reference prose and quote were intentionally not copied.

## Findings and follow-up

No actionable P0/P1/P2 findings remain.

- P3: decorative speck placement/size is an original approximation of the reference's quiet texture, rather than a pixel-identical pattern.
- Intentional substitutions: the owner-supplied photo and Dörtnal copy replace the reference photo/prose. The longer heading and shorter body produce different text wrapping and overall text-block height.
- This is an editorial section with no new interactive controls. Existing navigation/hero controls were not changed. Scroll, photo loading, both locale renders, and desktop/mobile layout were checked.

## Verification and implementation checklist

- [x] Section directly follows the hero.
- [x] Original selected photograph, exact Turkish copy, English translation, and alt text integrated.
- [x] Full and focused side-by-side comparisons completed after fixes.
- [x] Desktop/mobile/English captures inspected; no overflow or page errors.
- [x] ESLint and final production build including TypeScript pass; translation-contract tests pass.

final result: passed
