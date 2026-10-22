# Homepage iteration 2 — 2026-10-22

final result: passed

Latest owner-requested adjustment: hero poster removed and muted autoplay enabled. Browser verification confirmed no poster attribute, active automatic playback, looping, and working pause/resume controls. The design-comparison screenshots below predate this playback-only adjustment. Existing reduced-motion and data-saving preferences remain respected.

## Target and source evidence

User feedback: the first implementation did not follow https://www.labellevilloise.com/ closely enough. This iteration treats its composition and section proportions as the visual target, while retaining Dörtnal copy, palette, photography, contact information and event records.

Reference evidence:
- .local/iteration-2/reference-top.png — fresh desktop capture, 1440 × 1000.
- .local/iteration-2/reference-mobile.png — fresh mobile capture, 390px wide.
- .local/iteration-2/reference-measurements.json — fresh element bounds and typography measurements.
- .local/labellevilloise-desktop.png — complete same-day reference capture, 1440 × 6292. Used for the full-page and programme comparisons because the newer full-page capture contains several failed remote images. The complete capture's illustrations and posters were opened and reviewed, rather than treating missing remote images as empty design panels.
- .local/iteration-2/reference-programme-complete.png — complete reference programme crop, 1289 × 781.

Implementation: http://127.0.0.1:3000/ and /en.
- .local/iteration-2/home-top-final.png — 1440 × 1000.
- .local/iteration-2/home-full-final.png — full desktop page, 1440px wide.
- .local/iteration-2/home-mobile-top-final.png — 390 × 844.
- .local/iteration-2/home-mobile-final.png — full mobile page, 390px wide.
- .local/iteration-2/mobile-menu-final.png — open mobile navigation.
- .local/iteration-2/home-en-mobile-final.png — corrected three-line English heading.

Captures use deviceScaleFactor 1. Equal desktop/mobile viewport comparisons require no density conversion. Final implementation screenshots use NORMAL motion preferences: the homepage intentionally opens on its real venue-photo poster, with stage-video playback available from the play button. This is not a reduced-motion-only presentation.

Combined inputs opened and reviewed:
- .local/iteration-2/comparison-top-final.png — source left, implementation right, each 1440 × 1000.
- .local/iteration-2/comparison-mobile-final.png — source left, implementation right, each 390 × 844.
- .local/iteration-2/comparison-programme-final.png — focused portrait-poster, type, controls and spacing comparison. Each panel is 1289px wide, top aligned.
- .local/iteration-2/comparison-full-final.png — complete pages at 600px width each, top aligned. Empty canvas below the shorter page is comparison padding.

## Findings and iteration history

No actionable P0/P1/P2 findings remain for this iteration's homepage implementation. Owner design acceptance is separate from these implementation checks.

1. P1, first implementation: split heading/drawing hero, two-row navigation, plain rails, dense event cards and a separate photo-card section drifted from the source. Rebuilt as one 60px header, panoramic scene, centered three-line display heading, one full-width media area, a portrait-poster carousel, four alternating rows and a separate lights/courtyard/contact sequence. Evidence: comparison-top-final and comparison-full-final.
2. P2, artwork: the first new panorama had a tall building clipped behind the header. Regenerated it as a shallow arrangement of plants, bentwood chairs, pendant lamps and a small horse figure, with deliberate transparent padding. Evidence: home-top-a versus home-top-final.
3. P2, event imagery: generic fallback photographs lacked the source's poster identity. Extended the existing video-poster script to index public local event media, producing actual first-frame covers. The carousel retains real dates and titles and links into the existing programme. Evidence: comparison-programme-final.
4. P2, tablet header: logo and menu overlapped at 1024px. Increased the first grid cell's allocation below 1200px. Retested both languages at 1024px; no overlap.
5. P2, mobile English wrapping: the longer English heading wrapped to four lines. Applied a language-specific mobile type size. Both 320px and 390px English headings now use three lines without overflow.
6. P2, hero media: large embedded lettering in the high-resolution event promos became cropped in a wide background. The opening uses a sharp real venue photo; clean stage footage plays on demand. Promotional clips remain in their programme context. Controls were tested for play and pause.
7. P2, lower rows: an intrinsic photo height stretched the last editorial row. Positioned the photo within the row's measured bounds. Moved the long location heading to the spacious contact section, giving the invitation row the shorter existing heading.

Earlier captures are retained as home-top-a, home-full-a, home-top-b and home-full-b in .local/iteration-2. The former report is preserved as .local/iteration-2/design-qa-v1.md.

## Measured desktop layout

At 1440 × 1000, implementation measurements:
- Main content x=68, width=1289px: matches the source frame.
- Illustrated frame begins y=418px: source approximately 418px.
- Intro height 361px: matches the source.
- Full-width media starts y=779px, height 615px: matches the source.
- Programme starts y=1394px; its height is approximately 789px versus 781px in the complete reference. This small difference comes from Dörtnal date/title content.
- First alternating row begins approximately y=2183px versus y=2175px in the reference.

Later row heights follow actual Turkish/English copy. They preserve the two equal columns, alternating picture placement, divider treatment and 60px/80px desktop text padding.

## Required fidelity surfaces

- Fonts and typography: Archivo Black replaces the first pass's ordinary Google Sans display headings and approximates the reference's broad, heavy caps. It is loaded through next/font and scoped to the homepage. Google Sans remains body text. Turkish/English headings retain three lines at tested mobile sizes. The reference's proprietary Chaney font is not bundled.
- Spacing and layout: one rounded-bottom boxed header, shallow panorama, framed centered heading, wide media, horizontal portrait carousel with partial next tile, alternating half-width rows, ornamental base, hanging lights and a spacious two-column information area. Four combined comparison inputs were reviewed.
- Colors and tokens: Dörtnal cream, paper, wine, burgundy, rose and gold-family tokens replace the source's white/pink/coral. This is required by the user. Color checks report no raw CSS colors or token cycles.
- Image quality: four new transparent generated assets provide the shallow panorama, repeating columns, festoon lights and stage drawing. Existing façade/table drawings derive from real Dörtnal photos. Real event-video frames supply poster identity. Wide opening photography stays sharp; the existing lower-resolution stage clip is user-initiated. No CSS/SVG replacement drawings or reference-site artwork are included.
- Copy/content: original homepage, restaurant, manifesto, stage, signature events, footer and contact text is retained with a different hierarchy. Upcoming dates/times/titles come from the existing repository. No source-site French content or invented programme entries were introduced.

## Interaction and responsive verification

- Turkish and English checked at 320, 390, 768, 1024, 1440 and 1920px. No horizontal document overflow or header overlap after fixes.
- English mobile headings rechecked at 320/390 after the type adjustment: three lines.
- Next carousel button moves approximately one card; previous returns to zero. Buttons update enabled/disabled states. Swipe/native scroll is available on mobile.
- Menu opens, closes with Escape and returns focus to its trigger; modal navigation retains the new display type and palette.
- Locale switch reaches /en and updates html lang.
- Hero remains on its venue poster initially under normal preferences; manual play and pause work.
- Existing events, venue, reservation, menu, story, contact and legal destinations remain linked. No external messages or bookings submitted.
- Final images loaded successfully. Fresh-page browser checks recorded no page or console errors. A transient Fast Refresh hook-dependency warning during development disappeared on a clean reload.

## Automated validation

- npm run build:next: production build and TypeScript passed.
- npm run lint: passed, including all shared color checks.
- npm test: all 18 files and 97 tests passed.
- node scripts/create-video-posters.mjs: 12 real-video covers indexed successfully.
- node scripts/optimize-images.mjs: new art variants generated successfully.
- git diff --check: passed.

## Checklist

- [x] Re-study and measure the live reference.
- [x] Replace the first composition with the source's structure.
- [x] Generate and inspect the missing decorative art.
- [x] Use real event covers and a functioning portrait carousel.
- [x] Compare full page, top viewport, mobile and programme together with the source.
- [x] Fix the identified responsive, artwork and media issues.
- [x] Complete automated validation.

## Remaining differences

Dörtnal's palette, business content, images and drawings are intentional requirements. Archivo Black is a freely available substitute for the source's display font. Stage-video playback is on demand because the available wide-use footage is low resolution and other event promos have embedded poster lettering. Existing interior destination pages are outside this homepage iteration.
