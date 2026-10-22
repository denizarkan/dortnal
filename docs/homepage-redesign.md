# Homepage redesign — iteration 2, 2026-10-22

Reference: https://www.labellevilloise.com/

The homepage now follows the reference's composition: one 60px boxed header, a shallow illustrated panorama, a centered three-line display heading, full-width media, a portrait programme carousel and four alternating text/illustration rows inside decorative columns. Festoon lights, a spacious courtyard invitation, a two-column information section and a full-width footer complete the page. Dörtnal's existing palette, photography, Turkish/English copy, contact details and event data supply the content.

The hero has no poster image and starts uploaded stage footage `uploaded_9626afe00e48df736d796465.mp4` automatically, muted and looping, as subsequently requested by the owner. Event clips supply actual first-frame poster covers through the existing poster-generation script. Archivo Black supplies the broad display headings; reference-site artwork and proprietary fonts are not bundled.

Implementation: `src/components/site/homepage.tsx` and `homepage.module.css`, rendered by `src/app/[locale]/page.tsx`. Validation: [design-qa.md](../design-qa.md).

## Generated illustrations

All drawings were made with the built-in Image Gen tool, inspected over the actual paper color, and saved into the project. Transparent PNG masters are retained; the existing image optimizer indexes `illustrations` and generates responsive WebP variants.

### New panoramic scene

- Output: `public/assets/illustrations/dortnal-panorama-v2.png`, 2172 × 724, RGBA.
- References: Dörtnal façade, bar, shared-table photos and the reference website's captured composition.
- Final prompt:

> Revise image1 into a MUCH SIMPLER, SHALLOWER panorama matching image2's visual proportions. Keep Dörtnal subjects but REMOVE the large building on the right; replace it with potted Mediterranean shrubs, small cafe tables/chairs, a little horse statuette and a tall fringed floor lamp. Keep the central semicircular arch and two hanging lamps, a small meze table below. IMPORTANT CANVAS COMPOSITION: canvas 3072x1024 landscape. The entire upper 50 PERCENT of the canvas is completely transparent empty space. ALL visible line artwork must fit only in the LOWER HALF, between y=540 and y=1000, standing on a continuous baseline near y=1000, reaching almost the full canvas width. This is intentional production padding; I will display the bottom half as a shallow website skyline. No visible object may extend into the upper half. Simplify enormously: each chair, plant pot, lamp, glass and arch described by only a few fine clean contour strokes. NO detailed foliage, NO architectural detail, NO shading, NO hatching, NO solid fills, no letters. Extremely delicate thin muted burgundy #8b3944 outline only on TRUE TRANSPARENCY. Light spontaneous editorial line illustration. Reference2 is for the airy thin line density and balanced horizontal arrangement, not its French objects. All objects should be of similar low height so the skyline feels balanced.

### Ornamental columns

- Output: `public/assets/illustrations/dortnal-column-v2.png`, 887 × 1774, RGBA.
- References: captured side-column treatment and the wrought-iron window in `dortnal_main_03.jpg`.
- Final prompt:

> Create ONE narrow vertical ornamental border tile for a hospitality website, requested image proportions 1:5, 300px wide by 1500px high. Image1 is a style reference for the thin ornamental columns at its left and right edges, image2 is a subject reference for the actual Dörtnal wrought-iron window curls. Draw one continuous narrow Art Deco column made of three stacked tall rectangular panels with thin ray lines converging onto small circular spiral rosettes, connected by simple oval rings. Let the wrought-iron curls in the actual window subtly inform the spirals. Symmetrical, clean and very fine single muted burgundy #8b3944 contour lines, no thick outlines, no gray, no filled shapes, no gradients, no shading, no lettering. TRUE transparent background. The ornament should occupy almost the full image width and height, leaving only tiny transparent margins. Top and bottom terminate with matching oval ring halves so it can repeat seamlessly vertically. Flat delicate vector-like pen line art; this will display only 36px wide as the side columns of a frame. No scene, no other objects.

### Festoon lights

- Output: `public/assets/illustrations/dortnal-lights-v2.png`, 2172 × 724, RGBA.
- Subject reference: exterior string lights in `dortnal_main_18.jpg`.
- Final prompt:

> Generate one very wide delicate burgundy pen-line illustration of a single gently sagging string of festoon lightbulbs. Intended website decoration, 1500x300px panoramic composition. Use the first photo as subject reference: actual Dörtnal's street lights. The second image supplies airy outline illustration styling only. A fine curved cable enters from the far left high up, dips down toward the lower center, then rises to exit at far right high up, with 15 small irregular round bulbs on short loops spaced naturally along it. Simple thin even muted burgundy #8b3944 ink outlines, all bulbs empty contour shapes. Genuine transparent background. No background, no glow, no fill, no shadows, no other objects or posts, no lettering. Leave only small transparent margins. Refined spontaneous line-art illustration to float across the top of a programme section, light and elegant, not dark or heavy.

### Performance room

- Output: `public/assets/illustrations/dortnal-stage-v2.png`, 1536 × 1024, RGBA.
- Subject reference: `dortnal_venue_01.jpg`.
- Final prompt:

> Create a delicate editorial pen line illustration from the first photo of Dörtnal's actual performance room, using the second reference ONLY for airy sparse contour drawing style. Landscape 3:2 composition to sit in a 640x430px website panel. Show the actual room's hanging fringed pendant lamps, fabric ceiling swags, projection screen, a standing host near the screen, and just two small shared tables with a few seated guests holding glasses. Simplify architecture and people into elegant single-line contours, omit most interior clutter and background, leave generous transparent breathing space. Thin muted burgundy #8b3944 ink ONLY. True transparent background. No solid white or color fills, no hatching, no shading, no gradients, no detailed faces, no photo texture, no text or logos on the screen or walls, no thick sketch strokes. A light charming cultural-venue drawing, not an architectural rendering. Objects should spread naturally across the landscape rectangle, loosely framed by a simple doorway arch, all important elements fully contained.

### Building

- Source: `public/assets/images/dortnal_main_18.jpg`
- Output: `public/assets/illustrations/dortnal-facade.png`
- Use: homepage introduction.
- Size: 1536 × 1024, RGBA PNG.

Final prompt:

> Use case: style-transfer. Create one refined architectural pen line drawing from the attached photo of Dörtnal's actual corner restaurant in Urla. Asset for a hospitality website, landscape 3:2 composition, building isolated on a fully transparent background. Preserve the recognizable two-story corner facade, open rooftop pergola with beams, horse sculpture above the corner, tall arched window on left facade, shopfront awnings, small pavement tables and plants. Simplify to confident, delicate dark burgundy #59081e ink contours, slightly irregular hand-drawn architectural sketch, sparse detail, no solid areas, no grayscale shading or hatching, no surrounding sky, neighboring buildings, cars or people. Do not add architecture. No text or lettering. Generous transparent breathing room all around. Elegantly loose editorial line illustration, enough line weight to remain legible at 450px wide.

### Shared table

- Source: `public/assets/images/dortnal_food_07.avif`, supplied as a lossless PNG copy.
- Output: `public/assets/illustrations/dortnal-table.png`
- Use: restaurant editorial section.
- Size: 1536 × 1024, RGBA PNG.

Final prompt:

> Use case: style-transfer. Asset type: a decorative hospitality website line illustration, landscape 3:2, to display about 440px wide. Use the attached Dörtnal meze table photo as the subject reference. Isolate a small arrangement of three oval and round meze dishes, a fork, two stemmed wine glasses and a hand reaching into the composition, based on objects in this photograph. Draw ONLY sparse elegant thin burgundy #59081e pen contour lines on genuine transparent background. Refined loose French restaurant editorial line art with substantial empty space, airy, simple, spontaneous imperfect strokes, very little interior detail. No hatching, no shading, no gradients, no background scene, no tablecloth texture, no solid fills, no white fill, no photographic detail, no text. Composition balanced and contained with generous transparent margins. Keep the actual plate shapes and convivial shared-table feeling of the source.
