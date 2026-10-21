# Dörtnal Gastropub & Restaurant Website — Project Plan

Created: 2026-10-07  
Status: Event administration, automatic next-event homepage display, the bilingual menu page, and menu administration are implemented locally (2026-10-17). Hosted-service provisioning and verification remain launch work. Food photos will be supplied by the owner. See sections 20 and 30 for implementation and verification details.

## 1. Confirmed requirements

Build a new website for Dörtnal gastropub and restaurant using the stack below. The first deliverable is this plan. Product scope and specific visual treatments are proposals until agreed.

Confirmed design decision (2026-10-07): create a completely new design direction for Dörtnal. The earlier Art Deco direction is superseded for this project.

Confirmed product decisions (2026-10-07):

- The website is bilingual: Turkish and English, with Turkish as the default.
- Main navigation has eight items: **Ana Sayfa - Restaurant - Menü - Etkinlikler - Mekan - Hikayemiz - İletişim - Rezervasyon**. Each has a corresponding page. Menü is provisionally placed after Restaurant; its final position can follow the later navigation design.
- Restaurant menu has its own dedicated page and its own main navigation item.
- Reservations are handled through direct WhatsApp contact.
- Tapping the reservation button opens a chat with Dörtnal's WhatsApp Business account; visiting the site alone does not trigger a WhatsApp redirect.
- If the visitor cannot use WhatsApp directly, politely ask for their phone number only. The owner of Dörtnal follows up personally through WhatsApp.
- The intended business greeting is: “Dörtnal'a Hoşgeldiniz, size nasıl yardımcı olabiliriz?” The technically supported sequence is visitor sends an initial message, then the configured WhatsApp Business greeting replies when eligible; opening a chat alone does not send a business message.
- Build a simple admin-only panel for **menu and event management**.
- Admin can create, edit, and delete menu categories and items, including bilingual names/descriptions, TRY price options and extras, and item photo uploads/replacements. Item/category visibility switches and ordering controls are included. This supersedes the earlier text-only menu scope.
- Admin can create, edit, and delete events with title, description, performer/host, date, start/end time, poster image, and optional admission price. The owner approved these fields on 2026-10-17; see section 19 for the supplied example.
- Event names now come from a dropdown: **Uzun Geceler, Filmoterapi, Karaoke, Uzun Masa, Özel Etkinlik**. Özel Etkinlik reveals custom-name fields. Artists/hosts use repeatable rows with a plus button to add more and a remove control.
- The admin interface and **event content use Turkish only**, without a TR/EN switch or English event fields. Public event listings and the next-event homepage block use Turkish on both language routes. Other website content remains bilingual.
- Event posters may be images or videos: JPG/PNG/WebP up to 3 MB, or MP4/WebM up to 50 MB.
- Support weekly recurring events, including karaoke, with a switch allowing the admin to stop a recurring event.
- Automatically display the next event on the homepage, using the same event records as Etkinlikler.
- Event administration was implemented first. Current focus is the bilingual menu page and its admin panel.
- Phone-only fallback requests notify the owner by email; the owner then contacts the customer through WhatsApp. Email provider and recipient address are still to be supplied/selected.
- SEO and visibility in Google AI Mode are major priorities, targeting: **Urla restaurant, Urla restoran, Urla gidilecek mekanlar, Urla yapılacak şeyler, Urla pizza, Urla meyhane**.
- Audience: anyone interested in visiting Urla and Dörtnal.
- Currency: Turkish Lira (`TRY`, displayed as `₺` where appropriate).
- Main brand palette: **burgundy**. Background surfaces use the existing `--brand` color in `globals.css`. The background image was removed at the owner's request on 2026-10-17; retain the existing marble treatment where configured. This supersedes earlier navy and image-backed background directions.
- General website content is static and maintained through the development workflow. Menu and event records are the admin-editable exceptions. Menu editing includes item photos; event editing includes image/video posters.
- The owner supplies all images and videos. Codex prepares the English translations.
- After initial translations, the admin maintains both Turkish and English menu text. Events are entered and maintained in Turkish only.
- Existing website: **https://www.dortnalurla.com/**. The owner controls Google Business Profile and Search Console. Develop and test locally first; domain/DNS setup is deferred until deployment planning.
- Menu/event create/edit operations go live on successful save, and deletions remove the affected public content. No admin draft, preview, or separate publishing workflow is needed.
- Event fields and weekly recurrence are now confirmed. The owner will provide WhatsApp Business configuration, notification email, venue facts, and SEO positioning/content later. Treat these remaining inputs as deferred rather than repeatedly asking for them now. The example event's reservation phone is reference content, not confirmation of the website's WhatsApp Business destination.
- Schedule and budget are not planning constraints for this website; no deadline or monthly budget answer is required to continue planning.
- All content must be integrated into internationalization (`i18n`): Turkish and English content, interface strings, menu text, metadata, and media descriptions.
- The new visual direction is being defined section by section. Homepage Hero and Restaurant layout/copy are recorded in section 4, with Qissa as a design reference; detailed styling and later sections remain to be discussed.
- There is no AI use case inside the website. Remove the previously proposed AI SDK implementation from active scope; Google AI Mode visibility remains an SEO objective.

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 + React |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI components | shadcn/ui |
| Icons | Lucide |
| Database | PostgreSQL |
| Database platform | Supabase |
| ORM | Drizzle |
| Authentication | Supabase Auth |
| Hosting | Vercel |
| Images and files | Vercel Blob |
| Validation | Zod |
| Testing | Vitest + Playwright |
| Analytics | PostHog |
| Error monitoring | Sentry |
| AI integration | None in the website; earlier Vercel AI SDK 7 proposal superseded |
| Version control | GitHub |

Use a supported Node.js release and compatible package versions, pinned through a committed lockfile. Stay on the requested Next.js 16 major version; verify patches and peer dependencies when scaffolding. Package manager proposal: npm.

## 2. Product goals and working assumptions

The site should reach people interested in visiting Urla and Dörtnal, communicate the venue's atmosphere, present the restaurant, events, venue, and story in both languages, make the menu easy to browse, and connect guests with the team through WhatsApp. Search visibility for the six confirmed keywords and useful discovery through Google AI Mode are core goals. The admin should manage menu text and events without editing code; upcoming events should be visible on the homepage.

Provisional assumptions:

- One venue at launch.
- Visitors browse and initiate WhatsApp contact without creating accounts.
- Supabase Auth protects a provisioned admin account; public registration is disabled.
- A small admin area for menus and events lives within the same Next.js application.
- Event scheduling uses `Europe/Istanbul` for the Urla venue. The brand is Dörtnal; currency is Turkish Lira; Turkish is the default language with English available. The homepage Hero and Restaurant briefs are defined; detailed styling and the remaining sections are still in discussion.
- Content outside menu/event records is static, maintained in the codebase through i18n; no general page-content editor is planned.
- No website AI functionality or model-provider integration is planned.

Proposed success measures: successfully received phone-contact requests, WhatsApp handoff attempts, menu engagement, calls, and direction clicks. A WhatsApp link opening is not evidence of a sent message or confirmed booking. Establish a baseline after launch before setting conversion targets.

## 3. Navigation and launch scope

### Guest experience

The eight Turkish navigation labels are confirmed. The position of the added Menü item, English labels, URL slugs, and the content descriptions below are proposals.

| Turkish navigation | Proposed English label | Page purpose |
| --- | --- | --- |
| Ana Sayfa | Home | Venue identity, atmosphere, highlights, upcoming events from admin-managed records, and links to key pages |
| Restaurant | Restaurant | Food and drink experience, with a link to the dedicated menu |
| Menü | Menu | Dedicated food/drinks menu; admin-managed text and TRY prices |
| Etkinlikler | Events | Admin-managed events with the approved fields and weekly recurrence; public listing/detail presentation remains to be defined |
| Mekan | The Venue | Spaces, atmosphere, venue photography, and practical venue details |
| Hikayemiz | Our Story | Dörtnal's story and hospitality |
| İletişim | Contact | Address, contact channels, opening hours, and directions |
| Rezervasyon | Reservations | WhatsApp conversation initiated by reservation button; polite phone-only fallback when WhatsApp cannot be used |

The dedicated **Menü / Menu** page is one of the eight main navigation pages, accessible directly from the main navigation and through contextual links such as Restaurant. Its exact URL remains to be decided. The proposed menu presentation is accessible HTML, with category/item names, descriptions, and prices edited through text fields in both languages. All displayed prices use Turkish Lira.

Privacy information is a proposed footer/supporting page, not an additional main navigation item. A gallery can be part of Mekan; placement will follow the new design brief.

Keep phone and directions links easy to reach on mobile. The menu must work without downloading a PDF; an optional printable PDF can supplement it.

### Admin experience — menus and events

- Restricted admin sign-in, sign-out, and account recovery through Supabase Auth.
- Create, edit, and delete menu categories and items. Edit category/item names, descriptions, and TRY prices through text fields.
- Admin can upload, replace, and remove item photos (JPG/PNG/WebP, up to 3 MB). Hide/unhide categories or individual items and reorder them within their group/category. Menu videos are outside scope.
- Create, edit, and delete events using the approved title, description, performer/host, date, start/end time, poster image, and optional admission price fields. Support weekly recurrence with an admin switch to stop it. See section 19 for the event-first scope and example.
- Validate menu/event changes; successful saves become public immediately and refresh affected content, including upcoming events on the homepage. No drafts, admin previews, or separate publish step.
- Enforce admin access on the server for every read or write to protected management features.

The panel manages menus and events. It does not manage reservations, other page copy, venue settings, or general media. It has no staff/editor role hierarchy or customer accounts.

Plan deletion behavior explicitly: category deletion must handle existing items safely; event deletion must remove that event from Etkinlikler and homepage listings. Deletion confirmations are routine implementation details; no draft/published content lifecycle is required.

### Later scope, unless explicitly added to launch

- Live table inventory, automated confirmations, deposits, and cancellation links.
- Online ordering, delivery, payments, and POS integrations.
- Customer accounts, loyalty, gift cards, and multiple venues.
- Event ticketing, newsletter campaigns, and a full editorial CMS. The public Etkinlikler page itself is confirmed launch scope.

These features require additional operational decisions and, in some cases, providers beyond the confirmed stack.

## 4. Visual design and content

The owner is defining the new design and content with the homepage Hero and Restaurant sections. Record requirements section by section, then develop typography, color, spacing, image treatment, buttons, navigation, and motion as a small reusable design system. Use shadcn/ui primitives where useful and style them to suit the restaurant's identity.

Develop a completely new visual direction for Dörtnal, as confirmed by the owner on 2026-10-07. Establish a fresh brief and visual references, then explore typography, color, composition, photography treatment, and motion before selecting a direction. The previous Art Deco / flapper-era direction is superseded and must not guide this design by default.

Design deliverables:

1. Confirmed brand brief and visual references.
2. Sitemap for the eight main navigation pages, including Menü; mobile-first wireframes for key journeys.
3. Selected desktop and mobile visual direction.
4. Reusable tokens and components, including loading, empty, error, and success states.

The owner supplies all images and videos. Event form fields are now approved, and an example event is recorded in section 19. Remaining content includes the launch event programme and original posters, menu and TRY prices, any remaining Turkish copy and brand assets, confirmed venue address, WhatsApp number, owner notification email address, other contact channels, opening and kitchen hours, story, accessibility details, and privacy copy. Codex prepares natural English translations that preserve the meaning of the Turkish content. Maintain static content and general asset references through code changes; admin management covers menu text and event records, including event posters.

Turkish and English are confirmed. Turkish is the default; an explicit language switch should preserve the equivalent page where available. Integrate **all content into i18n**: navigation, page sections, event content, menu text, buttons, admin interface strings, validation, success/error states, metadata, image alt text, video captions/descriptions, and text values used in structured data. Keep static content in typed locale resources rather than hardcoding strings in components. Menu and event translations stored in PostgreSQL must be served through the same locale-aware content layer; these are the admin-editable exceptions to static locale files.

Codex prepares initial English translations for bilingual website/menu content during development. The admin maintains both languages for menu content. Events are the confirmed exception: names, artist names/descriptions, rich descriptions, and media descriptions are entered only in Turkish and displayed in Turkish on either public language route. No translation service is needed for events.

Routing proposal: unprefixed Turkish URLs and `/en`-prefixed English URLs. Final slugs remain to be selected. Set the correct document language and alternate-language metadata for each public page. The admin interface language is still to be decided.

### Homepage hero — confirmed brief

The hero uses a background video and centered content. The initial viewport should present the logo, navigation trigger, headline, paragraph, and two calls to action together, adapting the content spacing for mobile.

Owner-supplied assets found in the workspace:

- Temporary background video: `public/assets/videos/hero_temp.webm`, served locally as `/assets/videos/hero_temp.webm`.
- Logo: `public/assets/logos/logo.png`, served locally as `/assets/logos/logo.png`. Preserve the supplied logo and its aspect ratio.

Header/navigation:

- Place the Dörtnal logo at the top center, centered relative to the page.
- Place a hamburger icon and menu label at the top left. Proposed localized label: **Menü / Menu**.
- Main navigation is initially hidden and opens from this control. It contains all eight confirmed links: Ana Sayfa, Restaurant, Menü, Etkinlikler, Mekan, Hikayemiz, İletişim, Rezervasyon.
- The menu's expanded visual treatment, close control, and detailed animation will be defined with the remaining design decisions. Preserve accessible keyboard/focus behavior when implemented.

Centered Turkish content — preserve the owner's wording:

**Headline:**

> Urla Sanat Sokağı’nda eşsiz bir Gastropub, Mahalle Meyhanesi ve Etkinlik Mekanı

**Supporting paragraph:**

> Farklı zevklerin, ortak masaların ve hayatı olduğu gibi yaşayanların buluşma noktası... Odun ateşinden masadaki sohbete, tasarladığımız her geceden paylaştığımız her anıya kadar tamamen buraya ait hissedeceğiniz bir Dörtnal hikayesine hoş geldiniz.

**Buttons below the copy, in order:**

1. Masamıza Katılın
2. Sahnede Ne Var?

### English hero translation

**Headline:**

> A unique gastropub, neighbourhood meyhane and event venue on Urla Sanat Sokağı

**Supporting paragraph:**

> A meeting place for different tastes, shared tables and people who embrace life as it is... From wood-fired flavours to conversations around the table, from every evening we create to every memory we share, welcome to a Dörtnal story where you’ll feel completely at home.

**Buttons:**

1. Join Our Table
2. What’s on Stage?

Keep the Turkish/English headline, paragraph, button labels, navigation labels, and logo accessibility text in i18n resources when implementing the hero. The main headline should be real HTML text with an appropriate h1, readable over the video.

Proposed button destinations: **Masamıza Katılın / Join Our Table** uses the agreed reservation/WhatsApp contact flow; **Sahnede Ne Var? / What’s on Stage?** links to Etkinlikler. These destinations are proposals accompanying the confirmed labels. The WhatsApp number will still be supplied later.

Video implementation proposal: muted, looping, inline background playback, with an appropriate contrast overlay and a static/reduced-motion fallback. Final typography, color palette, overlay strength, responsive line breaks, button treatment, and media fallback remain design details to define.

The hero copy confirms the intended gastropub, neighbourhood meyhane, event-venue, and Urla Sanat Sokağı positioning. Detailed offering information and the remaining SEO copy will be written later.

The hero is now implemented locally with the supplied video/logo, bilingual copy, responsive styling, hidden navigation, language switching, and pause/play controls. See section 17 for implementation status. The Restaurant section below remains a brief awaiting implementation.

### Homepage Restaurant section — confirmed brief

Restaurant remains a planned homepage section. The latest confirmed first section below the hero is the manifesto; Restaurant placement will be decided with the remaining homepage content. On desktop, use a two-column composition: a slideshow of portrait/vertical photographs on the **left**, and the following heading and paragraph on the **right**. Use owner-supplied images from `public/assets/images/`; the final image selection and order remain to be chosen.

**Turkish headline — preserve the owner's wording:**

> Dörtnal’da seçim de ritim de tamamen size ait.

**Turkish paragraph:**

> Akdeniz ve Ege’nin köklü meze ve ocakbaşı kültürünü taş fırın pizzalarıyla aynı masada buluştururken, kadehinize göre özgürce hareket edebileceğiniz bir dünya yarattık.

**English headline:**

> At Dörtnal, the choices and the pace are entirely yours.

**English paragraph:**

> We bring the Mediterranean and Aegean’s rich meze and charcoal-grill traditions together with stone-oven pizzas at the same table, giving you the freedom to enjoy it all your way, whatever you choose to drink.

Keep this section's Turkish/English copy and image alt text in i18n. Use a semantic h2 below the hero's h1. The copy and photographs are static website content, separate from the admin-editable restaurant menu.

**Slideshow and responsive details to define:** autoplay versus manual advance, transition style/direction, timing, controls, selected photographs, and cropping. Portrait describes the image presentation; it does not by itself confirm a vertical animation direction. Proposed mobile layout: stack the imagery and copy without losing readability. If autoplay is selected, include pause/reduced-motion behavior. No extra section button has been specified.

### Qissa reference — inspected for inspiration

Reference: [Qissa](https://www.qissa.co.uk/), supplied by the owner. The homepage and first image/text section were inspected visually. Relevant observations:

- Centered logo with a hamburger/menu trigger on the left.
- A large portrait image to the left of a right-hand text column.
- Large serif headings, readable supporting copy, generous spacing, and a gentle content reveal.
- Dark navy surfaces with restrained gold accents.

Use the reference to inform the image/text balance, typography hierarchy, spacing, and transition rhythm. Dörtnal's final palette, typography, and slideshow treatment are still design decisions; the confirmed layout and owner-provided content remain the brief. Reference screenshots are saved locally under `.reference/` and excluded from Git.

**Homepage order confirmed so far:** Hero → Manifesto. The Restaurant brief remains available for a later position. Upcoming events remain required on the homepage; their position and remaining sections will be discussed next.

## 5. Application architecture

Use a single Next.js App Router application. Render static localized content as HTML, prerendering public pages where suitable; serve database-backed menus/events with explicit caching and refresh after admin changes. Server Components handle public content by default; Client Components provide interactive navigation, forms, and admin controls. Use Server Actions for menu/event mutations and phone submissions, with Route Handlers only where email delivery needs them. [Next.js App Router documentation](https://nextjs.org/docs/app)

Proposed data flow:

```text
Guest or admin browser
  -> Next.js pages, Server Actions, and Route Handlers on Vercel
     -> Zod validation and server-side authorization
     -> application services
        -> Drizzle -> Supabase PostgreSQL
        -> Supabase Auth for admin identity
        -> Vercel Blob for media
        -> chosen email provider for owner phone-request notifications

PostHog: selected product events
Sentry: application errors and operational diagnostics
```

Architecture decisions:

- Keep database credentials and privileged operations in server-only modules.
- Use Drizzle for business data and migrations; use Supabase clients for Auth.
- Run database operations in the Node.js runtime. Use an appropriate pooled runtime connection and a separate migration connection. Match driver settings to the selected pooler; the Drizzle Supabase guide calls out prepared-statement constraints for transaction pooling. [Drizzle Supabase guide](https://orm.drizzle.team/docs/connect-supabase)
- Use cookie-based SSR authentication with `@supabase/ssr`. Implement refresh plumbing following the Next.js guide, with verified identity and role checks at every protected operation. A redirect or protected layout alone is insufficient. [Supabase Next.js auth guide](https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs)
- Do not assume a direct Drizzle connection inherits a visitor's Supabase JWT or RLS identity. Use a least-privilege application database role and explicit server authorization; keep internal tables outside public API exposure or lock down their grants and policies.
- Cache saved public menu/event content explicitly and invalidate affected pages after successful admin create/edit/delete actions. Saves update the live content directly; there is no separate publish step. Event changes and recurrence-switch changes refresh both Etkinlikler and the homepage. Refresh the next-event selection as time passes, even without an admin edit; include eligible weekly occurrences and handle events ending after midnight. See section 19 for proposed scheduling behavior.
- Keep admin pages and any collected phone-contact data uncached and private.
- Keep all static content in typed Turkish/English i18n resources; expose editable menu/event text through the same locale-aware rendering layer. Reservation buttons link to WhatsApp; fallback phone submissions generate email notifications to the owner through a server-side service.
- Keep public site availability independent of analytics availability. No AI SDK, model-provider credentials, or AI endpoints are needed.

### Proposed repository structure

```text
src/
  app/
    (public)/            # Turkish-default and English guest pages
    (auth)/              # Admin sign-in and recovery
    admin/               # Protected menu and event management
    api/                 # Contact-delivery endpoints only if needed
  components/
    ui/                  # shadcn/ui components
    site/                # Navigation, menu, forms, page sections
    admin/               # Menu and event editor components
  i18n/                  # Locale routing and all localized content
    locales/             # Typed Turkish/English static content resources
    menu/                # Locale-aware adapter for editable menu text
    events/              # Locale-aware adapter for editable event text
  db/                    # Drizzle client, schema, queries
  lib/
    auth/                # Supabase clients and authorization
    validation/          # Zod schemas
    services/            # Business workflows
    storage/             # Vercel Blob integration
    analytics/           # PostHog event definitions
  proxy.ts               # Auth request plumbing, if required by SSR setup
drizzle/                 # Reviewed SQL migrations
tests/
  unit/                  # Vitest
  integration/           # Database and authorization behavior
  e2e/                   # Playwright
public/                  # Static brand assets
```

Next.js 16 introduces `proxy.ts` as the replacement convention for middleware. Follow version-specific setup rather than copying older middleware examples. [Next.js 16 release notes](https://nextjs.org/blog/next-16)

## 6. Initial data model

| Entity | Main fields and responsibilities |
| --- | --- |
| `menu_categories` | Turkish/English names and descriptions, food/drinks grouping, display order; no draft/published state |
| `menu_items` | Category, Turkish/English names and descriptions, price in integer minor units, currency fixed to TRY; internal display order if needed, with no admin media controls or draft state |
| `admin_access` | Provisioned Supabase Auth user ID and active state; access cannot be self-assigned |
| `events` | Approved localized title/description/performer or host, date and start/end times, poster image, optional TRY admission price; weekly recurrence configuration and an enabled switch; exact schema to be implemented |
| `contact_requests` (conditional) | Phone number and minimal email-delivery metadata if persistence is used for durable acceptance/retry |

Use foreign keys, indexes for public menu/event queries, database constraints alongside Zod, and reviewed migrations. Store technical timestamps in UTC. Prices are stored in kuruş as integer minor units and formatted by locale with currency TRY. Menu fields cover categories, item names, descriptions, and prices. Approved event fields and weekly recurrence requirements are recorded in section 19; the translation schema and occurrence calculation remain implementation work.

Supabase Auth owns credentials. The application does not need booking inventory, reservation status management, guest profiles, staff roles, or a general page-content database. Venue information, hours, and story are structured bilingual content in the codebase; menus and events are stored in PostgreSQL.

If phone-contact requests are stored for email delivery, define retention and deletion without adding a reservation-management dashboard to the admin panel.

## 7. Reservation workflow — WhatsApp contact

### Primary flow — reservation button to WhatsApp

Confirmed trigger: the visitor taps the reservation button. There is no redirect on website arrival. The button targets a conversation with Dörtnal's WhatsApp Business number.

Technical clarification: WhatsApp click-to-chat works on phones and WhatsApp Web, so PC/Mac visitors can also use the WhatsApp route. Opening the link does not disclose the visitor's phone number to the website or notify the owner that a visitor opened the chat. The visitor must send a message to start the conversation. [WhatsApp click-to-chat guidance](https://faq.whatsapp.com/5913398998672934)

Proposed implementation:

1. Use a click-to-chat link with Dörtnal's number and an optional localized **customer-authored** message, for example “Merhaba, rezervasyon yapmak istiyorum.” / “Hello, I'd like to make a reservation.”
2. The visitor sends that message or writes their own. Prefilling the composer is not automatic sending and does not create a message from Dörtnal.
3. Configure the desired greeting in the WhatsApp Business app: “Dörtnal'a Hoşgeldiniz, size nasıl yardımcı olabiliriz?” Greeting messages are sent in response to qualifying incoming messages, such as a first contact or a contact after 14 days of inactivity; they are not guaranteed every time a reservation link is opened. [WhatsApp greeting-message guidance](https://faq.whatsapp.com/501866148528310/?cms_platform=android)
4. The owner of Dörtnal replies personally and handles reservation details in WhatsApp. No chatbot or automated booking engine is involved.

Website copy, the prefilled visitor message, and fallback states belong in i18n. The WhatsApp Business greeting is configured outside the website; a bilingual greeting or a separate language-handling decision is needed because the website's language selection is not automatically a WhatsApp greeting setting.

### Phone-only fallback

For visitors who cannot or prefer not to use WhatsApp on their current device:

1. Politely offer a **phone-number-only** form. Proposed copy: “Telefon numaranızı bırakın, WhatsApp üzerinden sizinle iletişime geçelim.” / “Leave your phone number and we'll contact you on WhatsApp.”
2. Validate and normalize the number, including country-code handling for international visitors.
3. Send an **email notification to the owner** containing the submitted phone number; prevent accidental duplicates and abusive submissions. Provider and recipient address remain to be selected/supplied.
4. The owner contacts the customer directly through WhatsApp and handles reservation details in that conversation.
5. Show localized success only after the request has been durably accepted for delivery; provide retry/contact options on failure. Submission is not a booking confirmation.

Do not assume that every PC/Mac/tablet visitor lacks WhatsApp. Proposed UX: provide the WhatsApp route and a clearly visible phone-contact alternative. The site should not depend on detecting whether WhatsApp is installed or whether a cross-origin chat was successfully opened.

### Open implementation details

- Dörtnal's WhatsApp destination number.
- Email provider, verified sender, owner recipient address, and reliable delivery/retry behavior. Email is the confirmed notification channel.
- Final localized visitor-prefill text, phone-form copy, and WhatsApp greeting language/setup.
- Whether minimal phone-request persistence is necessary for that delivery method.
- Exact placement of the fallback and behavior when WhatsApp is unavailable.

These details do not expand the admin panel. Reservation conversations and confirmations happen through WhatsApp; the website has no booking engine, table allocation, or reservation-management dashboard.

## 8. Owner-provided images and videos

The owner provides all images and videos. Integrate these assets through the development workflow using Vercel Blob where appropriate, with static references and localized descriptions in i18n resources. Public venue media belongs in public storage. [Vercel Blob documentation](https://vercel.com/docs/vercel-blob)

The menu admin panel contains no media controls or upload endpoints. Prepare responsive images, useful alt text, video posters, captions where needed, and sensible loading behavior. Preserve page speed with compressed assets and deferred nonessential video loading. Any later replacement happens through the development workflow.

## 9. SEO and Google AI Mode visibility

### Target keywords and page intent

SEO is a primary requirement. Optimize for these exact Turkish search themes while writing useful, natural content. The mapping below is a content proposal within the confirmed sitemap.

| Target keyword | Proposed primary page | Supporting content |
| --- | --- | --- |
| Urla restaurant | Restaurant | Dörtnal's food/drink experience, location, and link to the menu |
| Urla restoran | Restaurant | Same intent as the English spelling; one strong page covering both naturally |
| Urla gidilecek mekanlar | Mekan | What the venue offers, atmosphere, location, and why/when to visit |
| Urla yapılacak şeyler | Etkinlikler | Genuine event and visit ideas tied to Dörtnal and Urla |
| Urla pizza | Menü | Stone-oven pizza positioning confirmed by Restaurant copy; support it with actual menu offerings and prices |
| Urla meyhane | Restaurant or Mekan, after factual confirmation | Relevant food, drink, and hospitality information only if this accurately describes the venue |

The supplied Hero and Restaurant copy confirms the neighbourhood meyhane and stone-oven pizza positioning. Use the forthcoming menu and venue details to support specific claims. Keep broader Urla discovery content useful to visitors and grounded in actual information; additional guide pages require a later sitemap decision. Avoid duplicate pages for near-identical keywords, keyword stuffing, and invented offerings.

### Search-ready implementation and content

- Deliver meaningful page text, menu items, navigation links, and venue details in rendered HTML, including on mobile. Keep photography/video complementary to textual content.
- Write distinct localized page titles, descriptions, headings, and useful introductory copy for each page; link related pages and the menu contextually.
- Make address, contact details, menu prices, hours, event dates, and practical visit information clear and consistent. Add visible answers to real visitor questions where they fit.
- Provide stable indexable locale URLs, self-canonical pages, reciprocal `hreflang` links for Turkish and English, and a sitemap. Do not canonicalize English pages to Turkish. [Google localized-page guidance](https://developers.google.com/search/docs/specialty/international/localized-versions)
- Keep production public pages crawlable and snippet-eligible. Verify robots directives, response codes, metadata, sitemap, and Googlebot access; isolate previews and admin pages.
- Add accurate `Restaurant` structured data using one stable business identity, with address, geo coordinates, phone, opening hours, menu URL, cuisine and price range where supported by real content. Validate it and keep it consistent with visible information; include event markup only when a real event page meets Google's requirements. [Google LocalBusiness guidance](https://developers.google.com/search/docs/appearance/structured-data/local-business)
- If an existing domain or site is replaced, inventory existing URLs and backlinks, preserve valuable paths, and plan relevant permanent redirects before launch.
- Keep WhatsApp handoff tied to a reservation-button interaction so visitors can browse public content before contacting the venue.

### Local discovery beyond the website

Existing site/reference domain: [www.dortnalurla.com](https://www.dortnalurla.com/). The owner confirms control of Google Business Profile and Search Console. Use those properties for migration planning and later performance measurement. Development comes first locally; domain/DNS access and connecting Vercel are deferred deployment tasks. Venue details and new SEO copy will be supplied later; the existing site's copy does not automatically replace these deferred inputs.

Plan a Google Business Profile review: accurate business identity/category, address, phone, regular and special hours, website/menu links, and owner-supplied media. Maintain consistent facts across the website and existing listings. Google describes relevance, distance, and prominence as the main local ranking factors. [Google local ranking guidance](https://support.google.com/business/answer/7091)

Encourage genuine guest reviews and responses, and seek relevant local/editorial references through real relationships. These are owner-operated activities; this planning task does not authorize modifying accounts, contacting publishers, or sending review requests.

### Google AI Mode

Google says existing SEO practices apply to AI Mode and AI Overviews, with no special AI files or dedicated schema required. Pages need to be indexed and eligible for snippets. Our approach is clear, factual, well-linked venue information, useful local content, and images/videos that support the text. [Google AI features guidance](https://developers.google.com/search/docs/appearance/ai-features)

There is no AI functionality inside the site, and the original Vercel AI SDK proposal is superseded. Codex's English translation work happens during development.

### Measurement and ongoing work

- Use the owner's existing Google Search Console property for a pre-launch baseline and launch verification; submit the updated sitemap and inspect key Turkish/English URLs when the new site is deployed.
- Establish a baseline for the six keywords and related query groups. Track impressions, clicks, CTR, position, landing pages, device, and relevant location context alongside menu/contact conversions.
- Review indexing, structured-data issues, and organic visibility after launch; update static content through code releases using actual performance and visitor questions.
- Track Google Business Profile performance separately. Review actual AI Mode appearances with dated examples; use the reporting available at implementation time and do not imply that all AI visits are individually attributable.

Treat improved visibility as an ongoing objective. Ranking, indexing, and AI Mode inclusion remain Google's decisions; launch acceptance is based on verified implementation and content quality, not a promised search position.

## 10. Quality, analytics, and monitoring

### User experience and discoverability

- Design for mobile, tablet, and desktop; verify touch targets, keyboard navigation, visible focus, contrast, form labels, and reduced-motion behavior.
- Target WCAG 2.2 AA through implementation and manual review; do not claim conformance based only on automated checks.
- Set a performance budget for photography, fonts, and client JavaScript. Target good Core Web Vitals: LCP at most 2.5 seconds, INP at most 200 milliseconds, and CLS at most 0.1; validate field performance after launch.
- Provide page metadata, canonical URLs, sitemap, robots rules, social previews, and accurate restaurant structured data.
- Keep previews and admin pages out of search indexes. Ensure public hours, address, and contact details remain consistent.

### Analytics and errors

Use PostHog for proposed events such as `menu_viewed`, `language_changed`, `phone_contact_submitted`, `whatsapp_handoff_attempted`, `phone_clicked`, and `directions_clicked`. Count a phone submission only after durable acceptance for delivery. A handoff event does not prove a WhatsApp conversation or reservation occurred. Exclude customer phone numbers from event properties and captured URLs; keep session replay off initially. Implement the agreed tracking/consent behavior before enabling collection.

Use Sentry for client/server failures, release identification, and actionable alerts. Redact request bodies, auth values, and guest details. Check a deliberate test error in a non-production environment before launch.

### Verification

| Tool or check | Coverage |
| --- | --- |
| Vitest | Phone validation, price formatting, localized menu validation, locale selection and WhatsApp-link encoding |
| Database integration checks | Menu/event create/edit/delete constraints, category deletion with items, admin authorization, upcoming-event selection and time boundaries; phone-request persistence/idempotency if used |
| Playwright | All eight navigation pages including Menü, Turkish default and English switching, reservation-button WhatsApp link and phone fallback, email success/failure states, admin sign-in and denied non-admin access, menu/event create/edit/delete with live update after save, homepage upcoming events |
| Manual review | Keyboard/screen-reader usability, responsive layout, real content, image crops, contact links |
| SEO and i18n checks | Rendered page content, localized metadata, reciprocal language links, canonical/sitemap consistency, structured data, untranslated strings, TRY prices |
| CI | Lint, TypeScript checks, applicable tests, and production build |

Use synthetic data and an isolated test database. Test public forms against oversized/invalid input and cross-user access attempts. Rate limits must work across serverless instances rather than relying on process memory.

## 11. Delivery phases

| Phase | Deliverables | Completion criteria |
| --- | --- | --- |
| 0. Complete the brief | Owner's remaining notes, event fields and schedule/display rules, content inventory, SEO mapping, email provider/recipient | Confirmed requirements recorded; remaining implementation choices resolved |
| 1. Design | Wireframes, selected visual direction, responsive key screens, tokens | Home, Menu, and Reservations direction agreed |
| 2. Foundation | Local Next.js project, bilingual routing, stack setup, environment template, GitHub CI, menu/event schema and admin Auth for development | Local build passes; migrations run in development; admin-only access is verified |
| 3. Public website | Eight main pages including Menü, all content in i18n, Codex-prepared English translations, owner-provided media, localized metadata | Confirmed navigation and guest journeys work locally in both languages; no hardcoded public copy |
| 4. Admin and contact workflows | Menu/event create/edit/delete, homepage upcoming events, WhatsApp handoff, phone fallback with owner email notifications, Business greeting setup instructions | Admin changes update public pages; upcoming events stay current; handoff and email delivery work; owner verifies greeting and replies in WhatsApp |
| 5. SEO verification | Keyword/intent coverage, factual content review, structured data, crawl/index checks, language metadata, existing URL inventory and redirect plan | Search implementation verified; existing Search Console property and Business Profile ready for launch checks with owner access |
| 6. Launch readiness | PostHog, Sentry, accessibility/performance review, tests, backup/restore procedure | Required checks pass; content and contact delivery are ready |
| 7. Production launch | Domain, production configuration, migrations, deployment, smoke checks | Public journeys verified; monitoring and operational ownership established |

Sequence by dependencies, prioritizing event administration before menu administration as requested on 2026-10-17. The owner does not require a target launch date or monthly budget during planning. Event fields are confirmed; remaining source content/media and contact destinations will be supplied later, without requesting delivery dates now. SEO and i18n inform the public pages from the beginning; phase 5 verifies that work rather than introducing it late.

## 12. Environments and deployment

- Start with local development and local verification. Domain/DNS access, hosted previews, and production setup are later deployment work, not prerequisites for the local build.
- Plan isolated preview/staging and production configuration for that later phase. Use GitHub pull requests with automated checks; add Vercel previews when deployment setup begins, keeping preview guest data and credentials separate from production.
- Store secrets in environment management and commit only an `.env.example` with placeholders.
- Plan variables for Supabase URL/publishable key, server-only runtime and migration database URLs, Blob token for development-managed media, PostHog configuration, Sentry configuration, email provider credentials, verified sender, and owner recipient address. The email provider is still to be selected. No AI provider credentials are required.
- Use reviewed Drizzle migrations in a controlled release step, not on every request or arbitrary preview build.
- Choose application/database regions together. Select suitable service tiers during setup; budget is not a planning constraint. Confirm domain/DNS access, notification sender identity, and account ownership before provisioning.
- Define a backup and restore process, verify it in a non-production environment, and favor backward-compatible schema changes so an application rollback remains possible.
- Document admin access/recovery, bilingual menu/event management, upcoming-event display, email delivery and owner WhatsApp follow-up, media maintenance, incident ownership, and deployment recovery.

## 13. Decision tracker

1. **Confirmed:** This is Dörtnal. Create a completely new design direction; the earlier Art Deco direction is superseded. The specific new direction remains to be selected.
2. **Confirmed:** Turkish and English; Turkish is the default. URL slugs and English navigation wording are still proposals.
3. **Confirmed:** Eight main navigation pages: Ana Sayfa, Restaurant, Menü, Etkinlikler, Mekan, Hikayemiz, İletişim, Rezervasyon. Menü has its own page and top-level navigation item; position after Restaurant is provisional.
4. **Confirmed:** Reservation-button interaction opens Dörtnal's WhatsApp Business chat. Visitor initiates the conversation; Business greeting replies when eligible; owner handles the conversation personally. Phone-only fallback is offered when direct WhatsApp use is unavailable. PC/Mac can support WhatsApp through Web; desktop does not inherently require the fallback.
5. **Confirmed:** Simple admin-only panel for menu and event create/edit/delete; no reservation or general page-content editor.
6. **Confirmed:** Audience is anyone interested in visiting Urla and Dörtnal. Currency is Turkish Lira. Owner supplies all images/videos; Codex prepares English translations. All content is integrated into i18n.
7. **Partly resolved:** Owner responds personally through WhatsApp; fallback phone requests notify the owner by email. The owner will provide WhatsApp number and recipient email later. Provider/sender setup and final copy/placement remain implementation details.
8. **Confirmed, updated 2026-10-17:** General page content is static. Admin can create/edit/delete bilingual menu categories and items, including names, descriptions, price options/extras, photo uploads/replacements, visibility and ordering. Events use a single Turkish description, image/video posters, and weekly recurrence with a stop switch; the next event appears automatically on Home. Both management areas are implemented locally.
9. **Confirmed:** No AI functionality in the website. SEO and Google AI Mode visibility are priorities for the six keywords listed in section 9.
10. **Confirmed:** Existing website is www.dortnalurla.com; the owner controls Google Business Profile and Search Console. Schedule and budget are not planning constraints. Develop locally first; domain/DNS work is deferred until deployment.
11. **In progress:** Homepage Hero and Restaurant design/content briefs are recorded in section 4. Restaurant follows Hero, with a portrait-image slideshow on the left and copy on the right. Qissa is an inspected inspiration reference; detailed styling and later sections follow.
12. **Partly resolved:** Event fields, weekly recurrence, the stop switch, and automatic next-event homepage display are confirmed. Public event detail-page/archive presentation and homepage placement remain open. SEO positioning/source copy and venue facts remain deferred. Inventory existing URLs during SEO migration planning.
13. **Confirmed:** Admin maintains both language versions of menu content after Codex's initial translations. Event content is Turkish only, superseding the earlier bilingual event requirement.
14. **Confirmed:** Saved menu/event changes go live directly. No draft/preview/publish workflow.

## 14. Owner questions and answers

Added at the owner's request. Answers can be given by number in chat, one at a time. These questions do not reopen confirmed decisions or start the deferred visual-design discussion. No answers are assumed.

1. **Answered:** The reservation-button tap opens WhatsApp. The business greeting wording is recorded in section 7, together with the supported visitor-message-first sequence. The owner handles the conversation personally.
2. **Notification channel answered; destinations deferred:** Phone fallback requests notify the owner by email; the owner follows up through WhatsApp. Owner will provide WhatsApp number and recipient email later. Provider/sender setup is still an implementation task.
3. **Answered, updated 2026-10-17:** Admin can create/edit/delete categories and items, including names, descriptions, price options/extras and item photos. Visibility and ordering controls are included. Admin maintains both Turkish and English menu text after the initial translations.
4. **Answered 2026-10-17:** Admin can create/edit/delete events with the approved fields, manage weekly recurrence with a stop switch, and maintain both language versions. The next event appears automatically on the homepage. The owner supplied the Filmoterapi Instagram screenshot as an example and confirmed its poster times, 19:00–00:00. See section 19.
5. **Deferred:** Owner will supply SEO positioning and the venue's distinguishing features later. Do not invent pizza/meyhane claims or ask again now.
6. **Deferred:** Owner will provide address, contact information, hours, and practical venue details later.
7. **Answered:** Existing site is www.dortnalurla.com. Owner controls Google Business Profile and Search Console. Existing URL inventory remains part of later migration work.
8. **Closed as a planning requirement:** Schedule and budget are not important constraints for this website. Do not request a launch deadline, content-delivery date, or budget now.

Other implementation proposals remain in their relevant sections, including locale URLs, English navigation wording, and the admin interface language. They can be settled during detailed planning.

### Further decisions — answered

1. **Deferred:** Domain/DNS access will be discussed later. Develop locally first.
2. **Confirmed:** Menü is a main navigation item with its own dedicated page. It is not limited to a Restaurant submenu.
3. **Confirmed:** No draft or admin preview system. Successful saves directly update public menu/event content.

## 15. Immediate next step

Review the local menu at `/menu` and `/en/menu`, and its editor at `/admin/menu`. Supply original food photos or upload them through the panel. Event content remains Turkish-only. Keep remaining owner-deferred inputs deferred; handle hosted-service setup, data transfer, domain/DNS, and deployment later.

## 16. Core implementation progress

Authorized by the owner on 2026-10-07: start development with the core system and a Hello World homepage.

Created the Next.js 16/React/TypeScript source, Tailwind/shadcn base setup, Turkish-default and English routing through next-intl, locale content resources, lazy Drizzle/Supabase connection helpers, Vitest/Playwright configuration, environment template, and README. Initialized local Git.

The homepage displays the requested exact text **Hello World** in both locale resources. Turkish is served at `/`; English at `/en`. The provisional locale URL scheme is now implemented for this initial core milestone. Neutral development styling is temporary; the homepage hero brief is now recorded in section 4, with implementation pending.

Historical state at the initial milestone: external services had not been provisioned, and admin routes, menu/event tables, reservation submissions, analytics, and monitoring were not implemented. Event/admin implementation now supersedes that state in section 20. The public homepage still does not require service credentials.

The initial npm registry `EACCES` blocker was resolved on 2026-10-07. Dependencies are installed, Next.js 16.4.0 is available, and package-lock.json has been generated. Fixed the local Turkish-route redirect loop by preserving the incoming URL for proxy rewrites with skipProxyUrlNormalize. Lint (without warnings), TypeScript, Vitest (2 tests), Playwright (6 desktop/mobile checks), and the final production build all pass. Both `/` and `/en` serve the Hello World homepage. See README.md for local commands.

Initial source-level checks passed before installation; the complete framework checks listed above now supersede that limited verification.

## 17. Homepage hero implementation

Built locally on 2026-10-07 at `/` (Turkish default) and `/en` (English). Uses the supplied `hero_temp.webm` and original `logo.png`, with a muted looping background, warm contrast overlay, Cormorant Garamond/Manrope typography, centered heading/paragraph, and the two specified calls to action. The logo is centered independently of the menu and language controls.

The main navigation is hidden in a full-screen dialog until the hamburger/label is activated. All eight links are present, with focus wrapping, Escape-to-close, focus restoration, and body-scroll handling. Locale switching preserves the equivalent page. Video can be paused/resumed and stays paused for reduced-motion preferences.

All public/interface text is in i18n resources. Localized route mappings are implemented; Turkish uses `/etkinlikler`, `/mekan`, `/hikayemiz`, `/iletisim`, `/rezervasyon`, while English uses the corresponding `/en` routes. Menu and Restaurant are directly linked.

The CTA links currently lead to localized destination shells for Events and Reservations. These shells show their page headings and shared navigation; full page content, WhatsApp handoff, phone form, and email delivery are still pending. Incomplete destination shells are marked noindex until their real content is built. No business number or email destination was guessed.

Verification: lint and production build (including TypeScript) pass; the two translation-contract tests and 14 Playwright checks pass. Desktop/mobile previews were visually inspected, with no horizontal overflow and the logo centered. Reference screenshots are stored in ignored `.reference/`.

## 18. Below-hero manifesto section

Built on 2026-10-08 from the owner’s supplied image/layout and replacement copy. This is the first section directly after the hero, using `public/assets/images/dortnal_main_01.jpg` on the left and the manifesto headline/paragraph on the right. The original image file is preserved; presentation uses a portrait crop.

Turkish headline:

> Haz, sorumluluk ve eylemin bir arada var olabileceğine ve
> var olması gerektiğine inanıyoruz.

Turkish paragraph:

> Bu yüzden tek bir kalıba sığmıyoruz; Dörtnal; bizim masamızda aldığınız her keyfin, misafirlerimizin huzurunu koruma sorumluluğunun ve tüm bunların arkasındaki o bitmeyen insan emeğinin ortak manifestosudur.

English translation, manifesto label, and image descriptions are integrated into i18n. The section follows the reference layout and typography; background colors follow the current stylesheet. Mobile stacks the image above the copy. The generated background texture was removed on 2026-10-09, and the later background image was removed on 2026-10-17.

Build, lint, TypeScript and translation-contract checks pass. Desktop/mobile and English rendering were visually checked; source/prototype comparisons and the refinement history are recorded in `design-qa.md` with final result passed. The Restaurant brief remains pending for later placement.

## 19. Event administration — confirmed brief, 2026-10-17

Current priority: events only. Menu administration remains in overall scope but is deferred until after the event work. This section records requirements and reference content; implementation is recorded in section 20.

### Confirmed fields and behavior

- The owner approved all proposed event fields: **title, description, performer/host, date, start time, end time, poster image, and optional admission price**.
- Maintain Turkish and English text, including poster accessibility text, using the existing i18n approach. Codex prepares initial English translations; the admin maintains both languages afterward.
- Support weekly recurring events such as karaoke. An admin switch must allow a recurring event to be stopped.
- Automatically display the **next event** on the homepage, using the same event data as Etkinlikler.
- Keep the previously confirmed immediate-save workflow: no drafts, preview, or separate publishing step.

### Implementation proposals

These are implementation defaults, distinct from the owner's explicit requirements above:

- Superseded by the owner's later decision: use repeatable artist/host rows with a plus button, as recorded in section 21.
- Use the venue's local timezone, proposed as `Europe/Istanbul`, for entry and weekly recurrence calculations; store absolute timestamps in UTC.
- Represent a weekly series using its initial date, local start/end times, and recurrence-enabled flag. Switching it off excludes future occurrences from public selection while preserving the editable record. Switching it on resumes upcoming occurrences without creating missed past dates.
- Support an explicit next-day end for overnight events. The confirmed example starts at 19:00 and ends at 00:00 the following day.
- Select the earliest eligible future occurrence across individual events and enabled weekly series. Refresh selection with time as well as after saves, deletions, or recurrence-switch changes. Handling an event already in progress remains a presentation detail to settle.
- Public archives, per-occurrence cancellation, and the exact homepage placement are not yet confirmed. Filmoterapi is an example event; do not assume it repeats weekly just because karaoke does.

### Supplied example — Filmoterapi

Source: owner-provided screenshot of [the Instagram post](https://www.instagram.com/p/DeZumWashBn/), read on 2026-10-17. The screenshot is the evidence for the details below. The bottom of the caption is cut off, so no missing capacity or other conditions should be inferred.

| Field | Visible content / confirmed interpretation |
| --- | --- |
| Title | Filmoterapi |
| Theme | Cinema, psychology, gastronomy, and art; a surprise film followed by discussion and a themed dinner |
| Performers / hosts | Şafak Uzun, Emrah Suat Onat, Pınar Arkan |
| Date | 17 Ekim, Cumartesi / Saturday, 17 October. The screenshot does not explicitly state a year; confirm the year before creating a dated event record. |
| Time | **19:00–00:00**, confirmed by the owner in chat. Midnight is the following day. The caption's conflicting 18:30–00:30 must not override this answer. |
| Admission | ₺2,500, including dinner; alcoholic and other drinks are excluded |
| Dinner | A themed four-course fixed menu accompanies the film experience |
| Reservation condition | A deposit is required to finalize the reservation; no amount is visible |
| Age restriction | 18+ due to the content and depth of analysis |
| Venue | Dörtnal, Urla; the poster displays Yeni Mh. Dere Sk. No. 20 |
| Reservation phone | 0530 851 11 40, as shown in the example; this does not independently confirm the website's WhatsApp Business configuration |
| Poster | Supplied screenshot shows the poster artwork; the original media asset is still needed for publication |

The film title is deliberately undisclosed. Do not infer it from the poster image or add a guessed film title to the website.

Use the approved bilingual description field for meal inclusions, drinks exclusions, deposit information, and the age restriction initially. Separate controls for these details have not been requested. If optional admission is left blank, omit the price rather than implying the event is free. This is reference content; no live event record has been created.

## 20. Event admin implementation — 2026-10-17

Implemented after the owner requested the panel and clarified that they want to finish the website locally before hosting it. External infrastructure choices are handled by the implementation and deployment workflow.

- **Local access:** `/admin` and `/en/admin`. With `npm run dev` and no hosted-service credentials, the owner sets a password on first use. Events, salted password hashes, expiring/revocable sessions, and uploaded posters persist in ignored `.local/` storage. No sample owner account or password has been created. Local mode accepts loopback admin requests and is disabled in production or with partial hosted configuration.
- **Event management:** list/search/filter, create/edit/delete, bilingual text and image descriptions, optional hosts and TRY prices, JPG/PNG/WebP poster uploads up to 3 MB, explicit next-day end times, and optimistic version checks to prevent stale edits overwriting newer work. Deletion requires confirmation. Unsaved edits warn before leaving.
- **Weekly recurrence:** initial date and local start/end time define the weekly schedule. The list switch pauses/resumes future occurrences while keeping the record editable. Resuming advances to a future date without replaying missed events. No per-occurrence cancellations were added.
- **Public display:** the next future event appears below the existing homepage stage showcase. The events pages show the next occurrence of each enabled event/series. The initial display rule advances when an event starts; open pages refresh every minute and on returning to the tab. Past records remain in the admin; there is no public archive. Empty homepages omit the next-event block until events exist.
- **Hosted implementation:** Supabase email/password sign-in, recovery callback, cookie refresh, verified user and active-admin checks on every protected operation, private/no-store admin responses, Drizzle schema/migrations, and Vercel Blob poster storage. The private `dortnal` schema has RLS and a restricted runtime role; the application still explicitly authorizes direct Drizzle access. A hosted account must be provisioned; registration is not exposed.
- **Deployment boundary:** live Supabase/PostgreSQL/Blob services have not been provisioned or exercised. Local records and images must be transferred deliberately during launch setup; local credentials/sessions must not be uploaded. Production fails closed when service configuration is missing. No migration or external publication was performed.
- **Verification:** production build including TypeScript passed; ESLint passed without warnings; 20 automated tests passed across translation, recurrence/time/price validation, local persistence/poster handling, authorization, session invalidation, pause/resume/delete behavior, stale-edit rejection, and hosted role-check mocks. HTTP checks confirmed Turkish/English setup and events pages, public homepage responses, and redirects protecting admin routes. Test records were isolated and removed; the owner's local store remains empty. No browser-control connection was available, so visual review and Playwright browser execution remain unverified. Hosted SQL/Auth/Blob verification remains deployment work.

Use `README.md` for local usage, local login recovery, migrations, and the hosted setup sequence. Menu administration remains deferred.

## 21. Fixed event choices and multiple artists — 2026-10-17

The owner requested and authorized these editor changes:

- Replace free event-name entry with a dropdown containing **Uzun Geceler**, **Filmoterapi**, **Karaoke**, **Uzun Masa**, and **Özel Etkinlik**, in that order.
- Selecting Özel Etkinlik opens custom-name fields in Turkish and English. Fixed programme names are filled automatically and retain their brand names in both languages.
- Use a **+ Sanatçı ekle** button to add more artist/host rows. Each row maintains Turkish/English text and can be removed. Empty rows are omitted; each populated row requires both languages. The implementation supports up to 20 artists.
- Store the selected event type and the ordered artist list. Saved artist names appear together in the admin list and public event/homepage cards. Existing freeform event names remain editable as special events; existing host text is preserved as one row rather than split on punctuation.
- Local records are adapted on read. The reviewed hosted migration adds the new columns and backfills existing records; it has not been applied to an external database.

Verification: production build including TypeScript passed, lint passed without warnings, and all 25 automated tests passed. New coverage checks fixed names, custom-event names, multiple artists, artist removal on save/reopen, bilingual validation, and legacy-record compatibility. Browser control remains unavailable, so visual browser verification is outstanding. No external migration was run.

## 22. Admin layout, Turkish interface, and video posters — 2026-10-17

Requested changes are implemented:

- Artist fields use the same column tracks and gap as the description fields. Remove controls sit outside the column layout, so artist inputs keep the same widths and horizontal alignment. Fields retain the requested 18 px text size.
- The event dropdown uses a custom chevron inset 16 px from the right edge, with room reserved in the select's padding.
- Removed the admin language switch and compact TR/EN field suffixes. The admin interface is fixed to Turkish, and language-prefixed admin URLs redirect to the canonical `/admin` path. Turkish/English content entry remains available as previously agreed; English-specific labels and help remain English.
- Event posters accept MP4 and WebM videos up to 50 MB alongside existing JPG/PNG/WebP images up to 3 MB. The editor and public cards show video playback controls without autoplay. Admin thumbnails support video media.
- Local upload requests require admin access and a matching origin, validate file headers and size, and save media in the existing private local store. Media URLs support streaming and byte-range requests for seeking.
- Hosted uploads use the Blob client SDK and an authenticated token endpoint, with allowed formats and per-type size limits. Videos bypass Server Action/function body limits. The existing poster URL column supports both media types; no database migration is required for videos.

Verification: production build including TypeScript and lint passed; all 32 automated tests passed. New tests cover video header detection, size caps, a 6 MB local video upload/save, cross-origin rejection, byte ranges/invalid ranges, and canonical Turkish admin redirects. HTTP checks verified the Turkish setup page, absence of the switch, and redirects from English admin URLs. Browser control is unavailable, so visual browser checks and real-browser playback remain unverified. Live hosted Blob uploads remain deployment verification work.

## 23. Event editor simplification — 2026-10-17

Removed the Etkinlik Programı eyebrow, the text below the editor's main heading, the Türkçe/English headings above descriptions, the optional note below the artist heading, and the content-section introduction. The main editor heading uses the sans-serif body font. The content section is now titled Etkinlik; artist labels use Sanatçı / Artist, and Sanatçı ekle uses 18 px text. Removed the next-day checkbox: an end time earlier than the start time now automatically means the following day. TypeScript, lint, and all 32 automated tests passed.

## 24. Artist descriptions and rich event descriptions — 2026-10-17

- Removed the separate Sanatçı group title and visible Etkinlik seçin label. The event dropdown retains an accessible name. All admin serif font declarations now use the sans-serif body font.
- Added optional bilingual Sanatçı açıklaması fields directly under each artist name. Populated descriptions require both languages, are persisted per artist, and are shown beneath artist names on public event/homepage cards. Existing artists receive empty descriptions when read.
- Removed the meal/age/deposit helper text beneath the event descriptions in both languages.
- Added a Tiptap editor for each event description, with bold, italic, underline, subheading, lists, quotes, links, undo, and redo. Both editors retain the requested 18 px body text.
- Rich descriptions use bounded, validated JSON with a supported node/mark list and safe link protocols. Public rendering uses explicit React elements rather than raw HTML. Plain text remains available for compatibility and content summaries; existing descriptions are preserved and safely loaded into the editor.
- Added reviewed migration `0003_event_rich_text.sql` for nullable rich-description columns. Artist descriptions use the existing JSON artist array. No external migration was applied.

Verification: production build including TypeScript, lint without warnings, and all 37 automated tests passed. New coverage checks formatted public output, lists/links, escaping, unsafe content rejection, bounded structures, rich description persistence, and artist-description persistence/validation. Browser control remains unavailable, so visual and interactive browser checks are outstanding.

## 25. Turkish-only events — 2026-10-17

The owner decided to remove English from events completely instead of using Google Translate. This supersedes earlier requirements for bilingual event entry.

- The event editor now has one Turkish custom-name field, one artist name/description per row, one rich description, and one media-description field. No English input is required for create/edit/save or recurrence changes.
- Public event-page headings, event content, artist descriptions, dates, event controls, and the next-event homepage block use Turkish on both website language routes. Shared navigation and the rest of the public website remain bilingual. Turkish event regions have `lang="tr"` for accessibility.
- Existing English database columns are retained for compatibility; new saves populate them from Turkish. They are not selected for public event display. Existing stored translations have not been bulk-deleted. No translation API was added and no schema migration is required.
- Verification: production build including TypeScript, lint, and all 38 automated tests pass. Save/reload tests now submit Turkish-only records; public text selection and missing-English validation are covered. HTTP checks confirm Turkish headings at `/etkinlikler` and `/en/events`, while the English homepage retains its English hero. Browser visual verification remains unavailable.

## 26. Description-only event content — 2026-10-17

Removed the separate artist-name and artist-description fields and artist add/remove buttons from the event editor. Use the single Turkish rich-text **Açıklama** field for event and artist information. New events have no separate artist entries; existing stored artist data is preserved when older records are edited. TypeScript and targeted lint checks passed.

## 27. Remove artist fields from storage — 2026-10-17

The owner explicitly requested database-schema removal after the editor controls were removed. This supersedes the storage-preservation behavior in section 26.

- Removed `artists`, `host_tr`, `host_en`, and the artist-array check from the current Drizzle schema. Generated and reviewed `0004_remove_event_artists.sql` to drop them from PostgreSQL.
- Removed the artist type, validation/output fields, hidden form payload, admin-list host display/search, and public artist block. Event information now comes from **Açıklama**.
- Legacy local records discard retired artist/host properties when read. Those properties were also removed from the existing local event store. Authentication and all remaining event fields were preserved.
- Production build including TypeScript, lint, and all 39 automated tests passed. Tests cover actual Drizzle table columns/constraints, stale-payload stripping, legacy cleanup, and description-based save/reload.
- The Supabase migration was **not applied**: the checkout has no `DATABASE_URL` or `DATABASE_MIGRATION_URL` in configuration or the execution environment. The migration is ready for the configured hosted database; no external database change is claimed.

## 28. Homepage upcoming-event refinement — 2026-10-17

- Renamed the section heading to **Sıradaki Etkinlik**.
- Date and time above the event name now use two prominent columns with larger text. Removed the visible “ertesi gün” suffix from public event cards; overnight calculations and semantic end timestamps remain accurate.
- Removed description line clamps and height limits. The complete saved rich description is shown on the homepage.
- Reused the homepage's existing MagneticGlowButton and restaurant-button sizing for **Etkinlik programı**, including the matching arrow icon. A small client wrapper keeps its localized link compatible with the shared Slot-based button.
- Removed the imposed 600×800 media dimensions and fixed video/image height caps. Media follows the available column width and its natural aspect ratio, with a responsive initial aspect-ratio fallback. Mobile stacks the media and event copy.

Verification: production build including TypeScript and lint passed. The 39 existing automated tests and a new shared programme-button rendering test pass. Live HTTP checks returned 200 for both homepage locales and the events page, confirming the new heading, date/time labels, absence of the next-day text, the shared CTA, and a video element without fixed width/height attributes. Browser control remains unavailable, so visual browser review is outstanding.

## 29. Menu source review and implementation brief — 2026-10-17

Current focus shifts to the public menu page and menu administration. The owner supplied the current menu in `public/assets/images/menu/` and will provide food images separately. All 26 supplied AVIF images were visually reviewed: 13 priced menu pages in the main folder and 13 category-introduction pages under `pics/`. Readable PNG derivatives were created only under ignored `.reference/menu-review/`; original assets were preserved.

### Source structure and requirements observed

- Food sections: Girizgah; Bahçeden; Eşlikçiler; Odun Ateşinde; Taş Fırında Pizza; Tatlı & Meyve.
- Drinks: Soğuk İçecekler; Taze İçecekler; Sıcak İçecekler; Cult Cocktails; Rakılar; Taze Fıçı Biralar; Şişe Bira; Kırmızı Şaraplar; Beyaz Şaraplar; Rose & Blush; Köpüren; Shots; Gin & Vodka; and five whisky groups (Smoky & Peaty, Japanese Whisky, Single Malts Scotch, Blended Scotch, Bourbon & Tennessee).
- The source includes both names/descriptions and TRY prices. Preserve actual menu copy, portion/volume information, category introductions, and venue notes during content extraction.
- Price options are necessary: glass/bottle wine, beer sizes, rakı bottle sizes, and different spirit pours/bottles. Some products exist only in selected sizes; dashes must not become zero-priced options.
- Extras include the charcuterie-board upgrade (+₺250), beer additions (+₺50), and coffee syrup (+₺80). Food portion weights and preparation notes are also present.
- The pizza Sadece Aşıklar Hayatta Kalır is marked as served only in August and September. Availability controls need to accommodate seasonal/unavailable items if selected by the owner.
- **Missing source value:** Kızarmış Peynir in Eşlikçiler has a description but no visible price. Obtain the correct price before creating a complete priced record.
- The `pics/` images are designed category introductions with embedded imagery and copy; they are not standalone food-photo originals. The owner will supply food images for the website.

### Decisions to resolve before implementation

1. Keep menu content Turkish/English as previously confirmed, or change this section to Turkish-only like events?
2. Confirm the public layout: proposed Food/Drinks tabs, category shortcuts, dish photography for food, and compact price listings for drinks; or use another owner-supplied direction.
3. Earlier scope kept admin editing text-only. Decide whether the menu panel should now also upload/replace item photos, or whether supplied photos remain maintained through the development workflow.
4. Confirm whether admin needs temporary item visibility and category/item reordering controls.
5. Obtain the missing Kızarmış Peynir price.

Existing decisions remain: admin-only management, create/edit/delete categories and items, TRY prices, and successful saves going live directly. Local development and the current Turkish admin styling are retained; hosting/provider setup remains later work. No menu schema, seed records, or menu UI were implemented during this source-review step.

## 30. Bilingual menu and administration — 2026-10-17

The owner confirmed bilingual menu content, the proposed Food/Drinks layout, editable item photos, visibility controls, and complete pricing. **Kızarmış Peynir is ₺500.** These decisions supersede earlier text-only menu scope and resolve the questions in section 29.

- `/menu` and `/en/menu` now render the real menu with Food/Drinks tabs, category shortcuts, localized search, complete descriptions, TRY prices, portion/size options, extras and venue notes. Food uses photo-ready cards; drinks use compact price lists. Tabs support arrow/Home/End keys and hidden panels remain correctly labelled.
- Transcribed all source pages into `src/lib/menu/source-menu.json`: **24 categories, 171 items and 232 price options**, with initial English translations. Every item has a price; unavailable size cells were omitted rather than becoming zero-price options. Original source images are preserved. Original dish photos remain owner-supplied; no stock/generated food photos or category-cover crops were substituted.
- Added **Menü** to the Turkish admin sidebar and implemented `/admin/menu`. Admin can create/edit/delete categories/items, edit bilingual text, select Food/Drinks, upload/replace/remove JPG/PNG/WebP photos up to 3 MB, manage mandatory price options and optional extras, hide/unhide items/categories with switches, and reorder within each group/category.
- Hiding a category removes its items from both public languages while retaining individual item visibility. Categories cannot be deleted while they contain products. Uploads validate file signatures and size, reject videos, and roll back files when saving fails. Version checks reject stale writes.
- Development automatically loads the transcribed menu and persists changes in the existing private local store without altering events or owner credentials. Hosted mode uses private PostgreSQL category/item tables, transactional writes and the existing admin authorization. The source import is offered only for an empty hosted menu and cannot overwrite custom records.
- Added/reviewed `0005_menu_management.sql` with category/item tables, foreign-key deletion protection, private grants and RLS policies for the server role. **No hosted migration was applied**; database credentials are not configured. Local records/photos still require a deliberate transfer at launch. Replaced/deleted photos remain stored pending later orphan cleanup.

Verification: production build and TypeScript passed; lint passed without warnings; **all 58 automated tests passed**. Added tests cover source completeness/pricing, bilingual output and escaping, required prices/labels, visibility inheritance, ordering boundaries, category deletion protection, authentication, local save/reload, photo/video validation, stale-write upload rollback and safe import. Live HTTP checks returned 200 for `/menu`, `/en/menu`, Home and events; `/admin/menu` redirects unauthenticated visitors to login and `/en/admin/menu` redirects to the canonical Turkish admin URL. Browser control is unavailable, so visual/interactive browser verification remains outstanding. Hosted Auth/PostgreSQL/Blob verification remains launch work.
