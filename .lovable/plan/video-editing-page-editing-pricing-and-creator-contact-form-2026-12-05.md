# Video Editing page, editing pricing and creator contact form

The site's colours, fonts and layout stay the same. The existing music video, animation, artwork and six approved service prices are not changed. The festive campaign and its single 10% saving stay in place until January 10, 2027.

## 1. Video Editing page (/video-editing)

- New hero with the eyebrow, headline, description and two buttons from your brief. "Explore Editing Services" scrolls to the services; "Request a Quote" opens Contact with video editing already chosen.
- Five service cards (YouTube & long-form, short-form & social, podcast & interview, gaming & stream, brand & promotional), each with its list of what's included and a note that filming, original AI footage and full UGC production are quoted separately.
- A "More than just cutting footage." section listing the eight capabilities.
- The four-step workflow (Discovery, Creative Editing, Review & Refinement, Final Delivery).
- Five editing showcase cards, each with its own look (accent, aspect-ratio frame showing 16:9 or 9:16, platform tags): YouTube Content Editing (YouTube & Creator Content), Short-Form Social Media Editing (Social Media Content), Podcast & Interview Editing (Podcast Production), Music Video & Visualizer Editing (Music & Entertainment), and Business & Promotional Video Editing (Commercial & Promotional Content). Each card shows the category, format, platforms and the techniques you listed, and is clearly labelled as a service example, not client work.
- Real work: Memories Together, Confetti, Chevy Song, 30 Seconds Demo and Music Video Edit stay with playback. Each is labelled "Commissioned" or "Concept" as it is today, and they can be filtered by All, YouTube, Short-form, Podcast, Gaming, Music and Promotional. A filter with no projects shows a friendly empty message. Nothing is invented: no client names, numbers or testimonials.
- The 12 FAQs with answers that match the pricing conditions, plus links to Pricing, Portfolio and Contact.

## 2. Pricing page: new "Video Editing & Content Production" section

- It sits apart from the existing service workflows and uses the same currency selector and conversion.
- Each price group uses the same category name and accent as its showcase card, so customers can match the service they need. Gaming & Stream keeps its own group with its own prices.
- Price cards for short-form (Essential $35, Signature $55, Advanced from $85), YouTube (Creator Essential $110, Creator Studio $175, Story-led from $275), podcast (single-camera from $150, multi-camera from $225, 3 clips $90, 5 clips $140), gaming (highlights from $125, montage from $150, clips from $35 each), brand (basic from $175, advanced from $275, product/commercial by custom quote), and monthly plans (Starter $135, Consistency $260 marked recommended, Publishing Partner $390).
- "From" prices are always labelled as starting prices, and custom-quote items show no amount.
- The pricing conditions from your brief appear as a clear list, and the monthly plans carry their own explanation.
- An editing estimator with category, package, final duration, raw footage duration, complexity, number of videos, output formats, deadline and one-time or monthly. It shows an indicative estimate in the chosen currency, applies the seasonal 10% only once, and switches to "Personalised quote needed" when limits are exceeded, for "From" or custom items, or for rush deadlines. It shows your disclaimer word for word.
- "Request this estimate" carries the selection to Contact, the same way the current calculator does.

## 3. Contact form

- New fields: creator/channel/business name, platform, content type, final duration, raw footage duration, number of videos, one-time or recurring, and channel/profile link. The existing name, email, service, deadline, budget, references and description fields stay.
- The music link field appears only for music-related services.
- The submit button reads "Request an Editing Quote" when video editing is chosen; otherwise it reads "Request a quote".
- Enquiries keep saving to the backend as they do today, and the new answers appear in the admin enquiry list. The site has no email notification for enquiries today, so this work doesn't add one.

## 4. Checks

Pricing maths and limit tests, a currency switch, a real test enquiry with conditional fields (deleted afterwards), the monthly totals, desktop and phone layouts, and confirmation that every existing price is unchanged. The unsaved lights, pop-up and search work from last time gets saved first.

## Technical details

- One central config, `src/lib/editing-pricing.ts`, holds all editing packages, limits and conditions. Its pure estimate function is unit-tested and reuses `convert`/`formatMoney` and `seasonalEstimate` applied to the original total.
- The editing packages are static config, not database rows, so they can't disturb the existing seeded pricing tables. If you'd like them editable from Admin later, they can move into the database then.
- New inquiry columns are added in a migration: `platform`, `content_type`, `final_duration`, `raw_footage_duration`, `video_count`, `arrangement` and `profile_url` (all nullable text). The insert policy stays unchanged, and the admin list displays these columns.
- Portfolio entries in `src/lib/portfolio.ts` get optional `editType`, `blurb`, `techniques` and `format` fields.
