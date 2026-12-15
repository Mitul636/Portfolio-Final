# Product Requirements Document (PRD)

## Mitul - Personal Developer Portfolio and Admin CMS

**Document version:** 1.0  
**Status:** Draft for implementation  
**Prepared:** 13 December 2026  
**Product type:** Personal portfolio website with private content-management dashboard  
**Primary owner:** Md. Musaddique Alam Khandaker (public display name: Mitul)  
**Initial location:** Dhaka, Bangladesh

---

## 1. Executive Summary

Build a distinctive, responsive personal portfolio for Mitul that presents his identity as a student, emerging software developer, AI builder, and technology entrepreneur. The public website should make it easy for visitors to understand who he is, what he is learning, what he has built, what technical environments he works with, and how to contact him.

The website must be connected to a secure private admin dashboard. Mitul should be able to update his biography, education, skills, projects, work and organization experience, certificates, awards, links, images, and downloadable CV without editing source code or redeploying the application for ordinary content changes.

The visual direction combines an editorial dark developer portfolio with carefully controlled motion: a bold introduction inspired by Porteix and Patrick Jane; project previews and pointer details inspired by Mavvi; scroll reveals informed by Niko Underwood and Theo Nolan; expressive navigation and transitions informed by Jorge and Billie Duvalle; technical storytelling informed by Sunroom, ItsMe Dragon, and Prajwal Deep; and an optional simulated terminal inspired by Flamé.

The website must be honest about experience level. It should present Mitul as a student and hands-on builder, not claim a degree, seniority, employment history, skills, client numbers, or outcomes that have not been confirmed.

## 2. Product Vision and Problem Statement

### 2.1 Vision

Create a living professional profile that grows with Mitul. A new project, technology, course, certificate, achievement, organization, or experience should be addable through the admin dashboard and appear on the public website after review and publishing.

### 2.2 Problem

A static CV quickly becomes outdated. A collection of social profiles does not tell a coherent story about the owner's work. A portfolio built only in code makes small updates unnecessarily difficult. The product solves these problems by combining:

- A clear public identity and introduction.
- A structured, searchable presentation of projects and technical interests.
- Verified education, experience, organizations, certificates, and achievements.
- A downloadable, replaceable CV.
- A private CMS that allows ongoing updates without code changes.

### 2.3 Product principles

1. **Evidence before claims:** only publish details that Mitul can support.
2. **Projects before adjectives:** show working projects and explain what was built.
3. **Student status is a strength:** communicate curiosity, practical learning, and progress honestly.
4. **Content is data:** public sections are driven by the CMS, not hard-coded in page components.
5. **Motion has a purpose:** animation should guide attention, not delay reading or navigation.
6. **Fast and accessible:** a strong visual experience must still work on mobile, keyboard, low-powered devices, and reduced-motion settings.
7. **Private by default:** admin and unpublished content must never be exposed publicly.

## 3. Goals, Non-Goals, and Success Measures

### 3.1 Goals

- Establish a memorable personal identity for a student developer and technology builder.
- Make selected projects the strongest proof of capability.
- Present AI, software development, Linux, server administration, VPS hosting, and automation as areas of interest and practice, with skill levels added only when verified.
- Display education, organizations, experience, certificates, and achievements in a maintainable structure.
- Provide a secure admin area for all routine content updates.
- Support certificate PDF/image uploads and project media uploads.
- Offer a current PDF CV download.
- Make the site responsive, accessible, indexable, and performant.

### 3.2 Non-goals for the first release

- Public user registration or visitor accounts.
- A multi-author publishing platform.
- A full learning-management system or course platform.
- A real remote shell, server console, or command execution interface.
- E-commerce, paid services checkout, or client billing.
- Automated claims about skill proficiency based on AI.
- A public comments system.
- A complex analytics suite.
- A public API for third-party consumers.

### 3.3 Success measures

The following are product targets, not claims about current traffic:

- A first-time visitor can identify Mitul's current focus and find a featured project within 10 seconds.
- Visitors can reach the projects, about, credentials, and contact areas within two interactions from the home page.
- The admin can add and publish a project or certificate without editing code.
- A content update appears on the public site after publishing, without a manual source-code deployment.
- Core pages pass mobile, keyboard, accessibility, and browser testing.
- Lighthouse target on representative production pages: Performance 85+, Accessibility 95+, Best Practices 90+, SEO 90+ (targets to be validated on deployed hosting; not guaranteed scores).
- Contact spam and unauthorised admin access are rate-limited and protected.

## 4. Target Audiences and User Needs

### 4.1 Primary audiences

**Recruiters, educators, and opportunity providers**  
Need a quick, credible overview of the owner's current education, projects, skills, certificates, and contact information.

**Developers and technical peers**  
Need project details, repositories, technology context, demos, and a way to understand how the owner approaches problems.

**Potential clients and collaborators**  
Need to understand the kinds of technical work the owner can discuss or help with, see relevant evidence, and contact him.

**Friends and the technology community**  
Need a personal introduction, current interests, progress, and links to public work.

### 4.2 Core user stories

- As a visitor, I want to understand who Mitul is and what he is currently focused on.
- As a visitor, I want to browse projects and open a detailed case study.
- As a visitor, I want to distinguish completed work from work in progress.
- As a visitor, I want to inspect certificates and see their issuer and credential details.
- As a visitor, I want to download the latest CV.
- As a visitor, I want to contact Mitul without needing an account.
- As the site owner, I want to add a new skill, project, certificate, or achievement from an admin dashboard.
- As the site owner, I want to save drafts and preview them before publishing.
- As the site owner, I want to upload and replace the public CV without changing application code.
- As the site owner, I want to unpublish or archive outdated items while preserving their records.

## 5. Design Research and Reference-Site Analysis

The supplied references are inspiration sources, not templates to copy. The recommended design should combine their useful patterns into one consistent visual system.

| Reference | Intended role in this product | Adopt | Avoid |
|---|---|---|---|
| [Porteix](https://porteix.framer.website/) | First-screen introduction | Large personal greeting, direct role statement, visible social/contact links | Copying the original designer identity or wording |
| [Patrick Jane](https://patrickjane.framer.website/) | Hero typography and capability statement | Oversized typography, memorable typographic rhythm, expressive text treatment | Excessive repeated lettering that harms readability |
| [Niko Underwood](https://nikounderwood.framer.website/) | Scroll effects and work navigation | Staged section reveals, clear work/about/contact navigation | Scroll hijacking or motion that blocks normal scrolling |
| [RURI](https://ruri.framer.media/) | Project archive and editorial navigation | Numbered archive, strong section labels, compact content index | Making the site cryptic or difficult to use |
| [Mavvi](https://mavvi.framer.website/) | Cursor, introduction, and project overview | Subtle custom cursor on desktop, toolkit strip, large project previews | Cursor effects on touch devices or effects that obscure controls |
| [Ava Moreno](https://free-function-721206.framer.app/) | Editorial project presentation | Archive/file-like labels, selected-work index, structured categories | Treating technical projects as graphic-design work |
| [Theo Nolan](https://theoportfolio.framer.photos/) | Section navigation and scrolling | Persistent simple navigation, clear work/about/services/contact routes | Overcomplicated navigation for a small site |
| [Portfolite](https://portfolite.framer.website/) | Theme and section composition | Strong contrast, well-separated services/projects/contact sections | Copying branding-agency content or fake testimonials |
| [LaunchFolio](https://launchfolio.framer.website/) | Stack and toolkit | A concise, grouped technology/toolkit area | Invented metrics, client counts, or proficiency scores |
| [Juno Reyes](https://junoreyes.framer.website/) | Capabilities and theme | Expressive section titles and service/capability presentation | Implying services the owner does not currently offer |
| [Sunroom](https://sunroomtemplate.framer.website/) | Engineering storytelling | Problem-to-build-to-result case-study structure | Using design-engineer claims that do not fit the owner's evidence |
| [Jorge](https://jorge-template.framer.website/) | Interactive transitions | Deliberate hover and page transitions, archive navigation | Heavy transitions on every interaction |
| [Billie Duvalle](https://billie-duvalle.framer.website/) | Immersive interaction | Selective image and section interaction | Animation that makes content inaccessible |
| [ItsMe Dragon](https://itsmedragon.netlify.app/) | Developer identity | Clear developer title, expertise areas, direct project entry points | Copying its Minecraft/Discord-specific positioning |
| [Flamé](https://flame.hynexcloud.online/) | Terminal-style element | Optional terminal-inspired overlay or easter egg | Executing real shell commands from the browser |
| [Prajwal Deep](https://prajwaaldeepgeddada.vercel.app/) | Technical positioning and project content | Clear software-builder statement and technical project categories | Claiming scale, production status, or experience without evidence |

### 5.1 Recommended design combination

- **Overall layout:** a modern editorial developer portfolio, not a generic SaaS landing page.
- **Hero:** Porteix + Patrick Jane.
- **Project previews:** Mavvi + Jorge.
- **Scroll reveals:** Niko Underwood + Theo Nolan.
- **Project archive:** RURI + Ava Moreno.
- **Toolkit:** LaunchFolio.
- **Capabilities:** Juno Reyes + Portfolite.
- **Technical identity:** ItsMe Dragon + Prajwal Deep.
- **Case studies:** Sunroom.
- **Optional terminal:** Flamé.

### 5.2 Visual direction

**Default theme:** dark editorial.  
**Suggested palette:** near-black charcoal background (#0D1112), slightly lighter surface (#151B1C), soft warm-white text (#F1F2EC), muted grey secondary text (#A3AAA5), and restrained lime/acid-green accent (#B7F36B). These are proposed design tokens and may be tuned during UI design.

**Typography:** one expressive display face for hero headlines and a highly legible sans-serif for body text and controls. Use a monospace face only for technical labels, code snippets, metadata, and terminal UI.

**Composition:** generous whitespace, large headings, thin separators, small index labels, strong project imagery, restrained borders, and consistent spacing. Use a 12-column desktop grid with a readable content width.

**Theme support:** dark theme by default; optional light theme may be added if it does not compromise the visual design. Persist the user's preference locally.

### 5.3 Motion and interaction rules

- Use subtle entrance/reveal transitions as sections enter the viewport.
- Use smooth scrolling only if it preserves browser accessibility, anchor navigation, and scroll restoration.
- Use project-card hover previews on desktop; on touch devices, provide an equivalent tap interaction.
- A custom cursor is optional, desktop-only, and must never replace the system cursor for essential actions.
- Respect `prefers-reduced-motion`; disable non-essential motion when requested.
- Avoid long intro sequences, forced scroll, continuous parallax on every section, and large video backgrounds.
- Animations must not delay access to text, links, forms, or keyboard controls.

## 6. Information Architecture and Routes

### 6.1 Public routes

| Route | Purpose | Release |
|---|---|---|
| `/` | Homepage and overview | MVP |
| `/about` | Background, approach, current learning focus | MVP |
| `/work` | Project archive with filters | MVP |
| `/work/[slug]` | Project detail/case study | MVP |
| `/experience` | Work and organization timeline | MVP |
| `/certifications` | Certificates and courses | MVP |
| `/contact` | Contact form and public links | MVP |
| `/resume` or `/resume.pdf` | Latest CV download | MVP |
| `/now` | Current focus and learning updates | Phase 2 |
| `/notes` and `/notes/[slug]` | Technical notes or blog | Phase 2 |
| `/terminal` or terminal overlay | Safe simulated terminal | Phase 2 / optional |

The site may use a single-page layout for some public sections, but projects and certificates must have shareable URLs. The navigation should remain straightforward even when animated.

### 6.2 Admin routes

- `/admin/login`
- `/admin`
- `/admin/profile`
- `/admin/links`
- `/admin/projects`
- `/admin/skills`
- `/admin/experience`
- `/admin/organizations`
- `/admin/education`
- `/admin/certifications`
- `/admin/achievements`
- `/admin/resume`
- `/admin/media`
- `/admin/messages`
- `/admin/settings`

Admin routes must not be indexed by search engines and must require authentication.

## 7. Public Website Requirements

### 7.1 Global header and navigation

- Show a compact wordmark based on the owner's chosen public name.
- Main links: Home, About, Work, Experience, Certificates, Contact.
- Provide a visible Resume button/link.
- Support a responsive mobile navigation drawer or menu.
- Show active section/page state.
- Navigation must work with keyboard and screen readers.

### 7.2 Homepage

The homepage is the main conversion page and should follow this content sequence:

1. **Hero / introduction**
   - Display name: Mitul (full legal/profile name available on About or footer).
   - Proposed headline: "Student developer building across software, AI and infrastructure." This wording is a draft and must be editable.
   - Short supporting introduction.
   - Primary actions: View Projects and Contact Me.
   - Secondary action: Download CV.
   - Location label: Dhaka, Bangladesh.
   - Optional profile photo/avatar; use no forced stock portrait.

2. **Ticker / toolkit strip**
   - A restrained moving or static row of confirmed technologies and focus areas.
   - Never show unconfirmed technology names as skills.

3. **Selected projects**
   - Show up to 3 featured published projects.
   - Each card: title, one-sentence summary, status, category, technology tags (only confirmed), preview image, and View Project link.

4. **What I work on / focus areas**
   - Software and web development.
   - AI-powered applications and generative AI.
   - Linux, server administration, VPS and hosting.
   - Automation and API integration.
   - Present as focus areas until individual skills are validated.

5. **Technology toolkit**
   - Group verified tools by category.
   - Optional proficiency labels: Learning, Familiar, Practicing, Confident. Do not use arbitrary percentage bars.

6. **Experience and affiliations preview**
   - Show verified role, organization, dates, and short description.
   - Separate employment/business roles from community affiliations or partnerships.

7. **Credentials and achievements preview**
   - Show selected certificates and the science-fair achievement when its event/date details are confirmed.

8. **Contact call to action**
   - Short invitation to discuss projects, collaboration, or technical opportunities.
   - Email and social links.

9. **Footer**
   - Name, location, current year, public links, privacy note, and optional last-updated date.

### 7.3 About page

- Editable biography.
- Current student status and education.
- Personal approach: learning by building, experimentation, technical problem-solving.
- Current interests and what the owner is learning now.
- Optional timeline.
- Link to projects, CV, and contact.
- Avoid personal details that do not serve a professional portfolio, including marital status or private identifiers.

### 7.4 Work archive

- Grid/list toggle may be considered; one clear responsive card layout is sufficient for MVP.
- Filter by category, status, or technology.
- Sort by featured order or newest update.
- Each card must show a title, concise summary, status, and appropriate media.
- Empty states must be helpful if no project matches a filter.
- Do not display placeholder or fake projects on production.

### 7.5 Project detail / case study

Each project supports:

- Project title and short subtitle.
- Status: Concept, In Progress, Prototype, Completed, Archived.
- Start date and optional end date.
- Problem or motivation.
- What was built.
- Owner's role and contribution.
- Technical approach / architecture.
- Confirmed technologies.
- Key features.
- Challenges and lessons learned.
- Results, only when measurable and evidenced.
- Screenshots, diagrams, demo video, repository, live demo, and related links.
- Related projects and return-to-work navigation.

The owner must be able to hide any field that is not yet known. Do not force every case-study section to be completed.

### 7.6 Skills and technology toolkit

Group skills into configurable categories such as:

- Programming Languages
- Frontend and Web
- Backend and APIs
- AI and Model Integration
- Linux and Server Administration
- Hosting and Infrastructure
- DevOps and Automation
- Databases and Storage
- Tools and Platforms

Important: categories are suggestions. Only add a technology as a skill after Mitul confirms hands-on use. The CV currently supports interests in AI, software/web development, Linux/server administration, VPS/web hosting, API integration, and automation/DevOps, but it does not provide a complete verified technology inventory. Therefore, show these as **Areas of Focus** until actual tools and proficiency are supplied.

Each skill record may include name, category, short context, proficiency label, logo/icon, website URL, related projects, sort order, and visibility.

### 7.7 Experience and organizations

Show work experience separately from organization affiliations.

**Work experience record:** organization, title, work type (part-time, owner, freelance, internship, other), location or remote, start/end dates, current flag, description, bullet responsibilities, related projects, and visibility.

**Organization/affiliation record:** organization, role (co-owner, partner, provider, member, volunteer, other), date range, description, external link, and visibility.

Do not silently convert a partner/provider affiliation into employment. Use the role wording supplied by the owner.

### 7.8 Education

- Institution name.
- Education level/class (editable text, not a forced university degree selector).
- Field: General Education, where appropriate.
- Location.
- Start date and optional expected completion date.
- Current/in-progress state.
- Optional details or achievements.

The current owner-provided context says he is entering Class 8. The uploaded CV lists Government Laboratory High School & College and General Education, but does not clearly state the current class. The CMS must allow this to be updated and the public site should show only the confirmed current wording.

### 7.9 Certifications and courses

- Display certificate title, issuing organization, issue date, expiry date if applicable, credential ID, verification URL, short description, and certificate media.
- Allow PDF and image attachments.
- Admin can choose whether the credential file is publicly viewable or only the metadata is public.
- Public cards should show issuer, date, and credential link when available.
- Do not call a course a professional certification unless the credential itself supports that wording.
- Support `Completed`, `In Progress`, and `Expired` states; expiration should be computed only when a valid expiry date is confirmed.

### 7.10 Achievements and awards

- Achievement title, event/organization, date, placement/award, description, evidence image/file, and related project.
- Support school science fairs and non-professional achievements without inflating their significance.

### 7.11 Contact

- Public email link.
- Optional social links.
- Contact form: name, email, subject (optional), message, consent checkbox or concise privacy note.
- Server-side validation, spam protection, rate limiting, and a success/error state.
- Store submissions in the admin message inbox and optionally email a notification to the owner.
- Do not expose the admin email or private configuration in client-side code.

### 7.12 CV / resume

- Admin can upload a new PDF and mark it current.
- Public Resume button downloads the current published PDF.
- Store file name, upload date, version label, and optional notes.
- Older CVs remain private or archived unless explicitly made public.
- The public site must not render stale CV content as current after a replacement.

### 7.13 Optional simulated terminal

A terminal-inspired UI may be included as an easter egg in Phase 2. It is a visual interface only and must never execute shell commands, scripts, SQL, or arbitrary server-side actions.

Allowed simulated commands can include `help`, `whoami`, `about`, `projects`, `skills`, `certificates`, `contact`, `resume`, and `clear`. Unknown commands return a safe help message. The command list and responses must be hard-coded or generated from public CMS data only. The terminal must have an accessible non-terminal alternative.

## 8. Admin CMS Requirements

### 8.1 Authentication and access

- Single-owner admin model for MVP; no public sign-up.
- Use Supabase Auth or an equivalent secure authentication provider.
- Require verified email and strong password; enable MFA if supported and configured.
- Protect all admin routes and all write operations server-side.
- Use secure, HTTP-only, same-site cookies or the auth provider's recommended secure session handling.
- Provide logout and session expiry.
- Optional recovery flow; never store raw passwords.

### 8.2 Dashboard overview

Dashboard summary cards may show:

- Published projects.
- Draft projects.
- Published certificates.
- Pending/unpublished content.
- Unread contact messages.
- Current CV version and last update.

Do not create fake visitor counts or performance stats if analytics are not connected.

### 8.3 Content management modules

Each module must support create, edit, preview, publish/unpublish, reorder, archive, and delete/restore where appropriate.

| Module | Required capabilities |
|---|---|
| Profile | Name, display name, headline, bio, location, avatar, current focus |
| Links | Add/edit/reorder social, repository, email, and website links |
| Projects | Full project editor, media gallery, tags, links, status, featured flag |
| Skills | Categories, skill entries, proficiency labels, linked projects |
| Experience | Roles, organizations, date ranges, responsibilities |
| Affiliations | Co-owner, partner, provider, community and organization records |
| Education | School, class/level, field, date range, status |
| Certifications | Certificate metadata, PDF/image upload, verification link, expiry |
| Achievements | Event, result, date, proof, related project |
| Resume | Upload, version, publish/unpublish, set current |
| Media library | Search, preview, metadata, replace, delete if unused |
| Messages | Read, unread, archive, mark spam, delete; no public reply function required |
| Settings | Theme options, SEO defaults, contact destination, feature toggles |

### 8.4 Draft and publishing workflow

1. Admin opens a content module.
2. Admin creates or edits a record.
3. The record is saved as Draft by default.
4. Admin previews the public rendering.
5. Admin publishes when ready.
6. Published data becomes visible on public routes.
7. Unpublishing removes the item from public queries but preserves the record in the CMS.

The UI must clearly distinguish Draft, Published, Archived, and In Progress project states. Project status and publication status are separate fields.

### 8.5 Upload management

- Accept PDF, JPG, PNG, and WebP for certificates and media; accept PDF for CV.
- Validate extension, MIME type, file signature where practical, size, and upload authorization.
- Suggested limits: 15 MB per certificate PDF, 8 MB per image, and 10 MB for the public CV; make limits configurable.
- Generate thumbnails for images where appropriate.
- Store files in Supabase Storage or compatible object storage.
- Use private buckets for unpublished/private documents and public buckets only for explicitly public assets.
- Never expose storage service keys in browser code.
- Admin can replace a file without changing the linked content record.

### 8.6 Preview, validation, and content quality

- Preview should match the public site as closely as possible.
- Required fields should be minimal; optional sections should remain optional.
- Validate dates and URLs.
- Warn when a public project has no summary or a certificate lacks an issuer.
- Warn when a date range is impossible or a current record has an end date.
- Warn when the content appears to contain placeholder text.
- Do not block publishing merely because an optional case-study field is blank.

### 8.7 Admin usability

- Responsive admin usable on desktop and tablet; mobile support for simple edits and uploads.
- Search, filters, sort, pagination where needed.
- Clear empty states and confirmation before destructive actions.
- Autosave or explicit Save Draft with unsaved-change warnings.
- Toast/status feedback after save, publish, upload, and delete.
- Reordering through accessible controls; drag-and-drop may be supplementary, not the only method.

## 9. Data Model

Use a relational database. A recommended initial model is below; exact column types and naming can be adjusted during implementation.

### 9.1 Core tables

**profiles**
- `id`, `display_name`, `full_name`, `headline`, `summary`, `bio`, `location`, `avatar_media_id`, `email_public`, `current_focus`, `created_at`, `updated_at`.

**profile_links**
- `id`, `profile_id`, `label`, `url`, `kind`, `sort_order`, `is_public`.

**projects**
- `id`, `title`, `slug`, `subtitle`, `summary`, `problem`, `solution`, `contribution`, `technical_details`, `challenges`, `learnings`, `results`, `status`, `start_date`, `end_date`, `is_featured`, `publication_status`, `sort_order`, `seo_title`, `seo_description`, `published_at`, `created_at`, `updated_at`.

**project_media**
- `id`, `project_id`, `media_id`, `caption`, `alt_text`, `sort_order`, `is_cover`.

**skills**
- `id`, `name`, `slug`, `category_id`, `context`, `proficiency`, `icon`, `website_url`, `publication_status`, `sort_order`.

**skill_categories**
- `id`, `name`, `description`, `sort_order`, `is_public`.

**project_skills**
- `project_id`, `skill_id`.

**experience**
- `id`, `organization_name`, `role_title`, `work_type`, `location`, `start_date`, `end_date`, `is_current`, `description`, `responsibilities`, `publication_status`, `sort_order`.

**organizations**
- `id`, `name`, `role_title`, `relationship_type`, `start_date`, `end_date`, `is_current`, `description`, `website_url`, `publication_status`, `sort_order`.

**education**
- `id`, `institution`, `level`, `field_of_study`, `location`, `start_date`, `expected_end_date`, `is_current`, `description`, `publication_status`, `sort_order`.

**certifications**
- `id`, `title`, `issuer`, `issue_date`, `expiry_date`, `credential_id`, `credential_url`, `description`, `media_id`, `publication_status`, `sort_order`.

**achievements**
- `id`, `title`, `event_name`, `issuer_or_organizer`, `date`, `result`, `description`, `media_id`, `related_project_id`, `publication_status`, `sort_order`.

**media**
- `id`, `storage_path`, `bucket`, `file_name`, `mime_type`, `file_size`, `alt_text`, `caption`, `is_public`, `uploaded_at`.

**resumes**
- `id`, `version_label`, `storage_path`, `uploaded_at`, `is_current`, `is_public`, `notes`.

**contact_messages**
- `id`, `name`, `email`, `subject`, `message`, `status`, `received_at`, `ip_hash_or_abuse_key` (only if required for rate limiting; avoid storing raw IP longer than necessary).

**site_settings**
- `id`, `setting_key`, `setting_value`, `updated_at`.

### 9.2 Common content fields

Content entities should use consistent fields where appropriate:

- `publication_status`: Draft, Published, Archived.
- `sort_order`: integer for manual ordering.
- `created_at` and `updated_at` timestamps.
- Optional `published_at` timestamp.
- Optional `seo_title` and `seo_description` for shareable pages.

### 9.3 Data integrity

- Use unique slugs for projects and public notes.
- Use foreign keys for related media and project/skill relationships.
- Prevent public queries from returning draft or archived content.
- Store dates in ISO date format in the database; preserve original date text in notes when source documents are ambiguous until confirmed.
- Use soft-delete/archive patterns for important records.

## 10. Technical Architecture Recommendation

### 10.1 Recommended stack

| Layer | Recommended technology | Reason |
|---|---|---|
| Application | Next.js with TypeScript | Strong routing, server rendering, metadata, and maintainable full-stack structure |
| UI | React + Tailwind CSS | Reusable responsive components and consistent design tokens |
| Motion | Framer Motion or Motion for React | Scroll reveals, transitions, and controlled interaction |
| Database | Supabase PostgreSQL | Structured content and relational queries |
| Authentication | Supabase Auth | Owner-only dashboard authentication |
| File storage | Supabase Storage | Certificate, CV, avatar, and project media uploads |
| Forms/email | Server-side action/API + Resend or SMTP | Contact notifications without exposing secrets |
| Spam protection | Cloudflare Turnstile + rate limiting | Reduce automated contact form abuse |
| Deployment | Docker on an owner-controlled VPS or a managed Next.js host | Flexible deployment; keep provider choice configurable |

This is a recommended architecture, not a requirement to use every provider. Equivalent services may be substituted if they support secure authentication, PostgreSQL or an equivalent relational model, and private file storage.

### 10.2 High-level architecture

- Browser requests public pages from the Next.js application.
- Public page queries retrieve only published, public-safe content.
- Admin users authenticate through the auth provider.
- Admin server actions/API routes validate session and authorization before database writes.
- Database stores content and publication state.
- Object storage stores uploaded media and PDFs.
- Contact form posts to a server endpoint, validates input, checks spam controls, stores the message, and sends an owner notification.

### 10.3 Environment and secrets

- Keep database, storage, email, and auth secrets in environment variables.
- Provide `.env.example` with variable names and descriptions but no real secrets.
- Never commit `.env` or service-role keys.
- Use separate development and production projects/buckets.
- Rotate exposed keys and document deployment configuration.

### 10.4 Deployment

- Provide a production Dockerfile and, if useful, Docker Compose for the web application.
- Support reverse proxy deployment with HTTPS.
- Add health-check endpoint and structured server logs.
- Use automated database backups from the database provider or scheduled backup process.
- Document restore steps and test them before launch.
- Keep a staging environment for testing schema and content changes.

## 11. Security, Privacy, and Compliance

- No public registration.
- Enforce server-side authorization on every admin mutation.
- Apply row-level security (RLS) or equivalent database policies.
- Public database access must be read-only and limited to published fields/records.
- Admin write access must require an authenticated owner session.
- Use HTTPS in production.
- Rate-limit login attempts and contact submissions.
- Validate and sanitize all user-generated text and URLs.
- Protect against XSS, CSRF, SQL injection, broken access control, and unsafe file uploads using framework/provider best practices.
- Do not store passwords directly.
- Do not store unnecessary visitor personal information.
- Provide a simple privacy notice explaining contact form handling.
- Make public display of certificate files an explicit admin choice.
- Keep admin pages out of search indexes with authentication and `noindex` metadata; `robots.txt` is not an access-control mechanism.
- Terminal interface must not execute commands on the host or expose environment variables, paths, logs, secrets, or server internals.

## 12. Accessibility and Responsive Requirements

- Semantic HTML landmarks and heading order.
- All functions available by keyboard.
- Visible focus state.
- Proper labels and validation for forms.
- Alt text for meaningful images; decorative images use empty alt text.
- Sufficient contrast in both themes.
- Reduced-motion mode.
- No content conveyed by color alone.
- Touch targets sized for mobile.
- No horizontal overflow at 320 px width.
- Responsive layout for mobile, tablet, laptop, and wide screens.
- Cards and navigation must remain usable without hover.
- Avoid tiny body text and excessive all-caps text.

## 13. SEO and Sharing

- Unique title and meta description per public route.
- Open Graph and social preview metadata.
- Canonical URL configuration.
- XML sitemap and robots configuration.
- Structured data for Person and CreativeWork/SoftwareSourceCode where accurate and supported.
- Project slugs that are readable and stable.
- Meaningful alt text and descriptive link labels.
- Admin and draft pages must not be indexed.
- No unsupported SEO claims such as ratings, reviews, or organization scale.

## 14. Analytics and Observability

MVP can launch without third-party analytics. If analytics are added:

- Prefer privacy-conscious aggregate analytics.
- Track only useful events: project views, resume downloads, contact form submissions, outbound project links.
- Do not collect sensitive personal information.
- Show no public visitor counter unless data is real and reliable.
- Log application errors and upload failures without logging secrets or full contact message contents.

## 15. Non-Functional Requirements

| ID | Requirement | Acceptance target |
|---|---|---|
| NFR-01 | Responsive | No broken layout at 320 px, 768 px, 1024 px, and 1440 px widths |
| NFR-02 | Performance | Optimized images, lazy loading below fold, limited animation payload |
| NFR-03 | Accessibility | Keyboard-complete; semantic structure; reduced motion; high contrast |
| NFR-04 | Security | Owner-only admin; server-side checks; secure secrets; upload validation |
| NFR-05 | Reliability | Graceful empty/error states; backups and documented recovery |
| NFR-06 | Maintainability | Shared components, typed data contracts, reusable CMS modules |
| NFR-07 | SEO | Metadata, sitemap, canonical URLs, share previews |
| NFR-08 | Portability | Docker-capable deployment and documented environment setup |
| NFR-09 | Content freshness | Admin edits update the site after publish without source edits |
| NFR-10 | Reduced motion | Non-essential motion disabled when user requests reduced motion |

## 16. Functional Requirements and Acceptance Criteria

### 16.1 Public site

- **FR-PUB-01:** Homepage displays the current published profile information.  
  *Acceptance:* changing the profile headline in admin and publishing updates the homepage.
- **FR-PUB-02:** Project archive lists only published projects.  
  *Acceptance:* drafts and archived projects are not visible publicly or in public search results.
- **FR-PUB-03:** Project detail pages show only populated fields.  
  *Acceptance:* empty optional sections do not render empty headings.
- **FR-PUB-04:** Project filters work on desktop and mobile.  
  *Acceptance:* selecting a category/status returns matching projects and can be cleared.
- **FR-PUB-05:** Certifications page displays published credential metadata.  
  *Acceptance:* public file links work only for records marked public.
- **FR-PUB-06:** Resume action downloads the current published PDF.  
  *Acceptance:* replacing the current resume changes the public download target.
- **FR-PUB-07:** Contact form validates and stores a message.  
  *Acceptance:* invalid email/message is rejected; valid message appears in admin inbox.
- **FR-PUB-08:** All public pages are usable on mobile and by keyboard.  
  *Acceptance:* manual keyboard test can reach and activate every control.

### 16.2 Admin CMS

- **FR-ADM-01:** Only authenticated admin users can access dashboard routes.  
  *Acceptance:* unauthenticated users are redirected to login; direct API calls are also rejected.
- **FR-ADM-02:** Admin can create, edit, preview, publish, unpublish, archive, and delete supported content.  
  *Acceptance:* all actions persist and affect public queries according to publication state.
- **FR-ADM-03:** Admin can add and reorder projects.  
  *Acceptance:* homepage featured order and work archive order reflect saved sort order.
- **FR-ADM-04:** Admin can add skills and link them to projects.  
  *Acceptance:* related skills appear on the project page and selected public skill sections.
- **FR-ADM-05:** Admin can upload certificate files and metadata.  
  *Acceptance:* allowed files upload; disallowed types/sizes are rejected with a clear message.
- **FR-ADM-06:** Admin can upload and set a current CV.  
  *Acceptance:* exactly one resume can be current and public at a time unless explicitly designed otherwise.
- **FR-ADM-07:** Admin can read and archive contact messages.  
  *Acceptance:* message status persists and unread count updates.
- **FR-ADM-08:** Admin can edit social/contact links and site settings.  
  *Acceptance:* changes are reflected in public footer/header after publishing.
- **FR-ADM-09:** Admin can save incomplete draft records.  
  *Acceptance:* optional missing fields do not prevent saving a draft.

### 16.3 Content integrity

- **FR-DATA-01:** The CMS supports editable and optional fields for every content entity.
- **FR-DATA-02:** Project status is separate from publication status.
- **FR-DATA-03:** Certificate expiry is displayed only when the date is verified and present.
- **FR-DATA-04:** Date ambiguity can be recorded in an admin note until confirmed.
- **FR-DATA-05:** No fake testimonials, ratings, metrics, employers, or skill levels are seeded.

## 17. Initial Content Seed from the Supplied CVs

The following is the starting content supported by the supplied resume PDFs and prior owner-provided context. It must be reviewed in the admin dashboard before public launch.

### 17.1 Profile

- Full name: Md. Musaddique Alam Khandaker.
- Public display name: Mitul (confirm preferred public styling).
- Current CV headline: Aspiring Software Developer.
- Recommended portfolio headline draft: Student Developer | AI, Software and Infrastructure. The owner may edit this.
- Location: Dhaka, Bangladesh.
- Email: mitul.khandaker123@gmail.com.
- GitHub: https://github.com/Mitul636.
- Instagram: https://instagram.com/mitul_khandaker.error (confirm public use).
- Discord handle shown in CV: `mitul_playzop` (confirm a public profile/invite link before linking).
- No phone number or LinkedIn URL is confirmed in the supplied CV.
- Do not publish marital status or other irrelevant personal details from the CV.

### 17.2 Education

- Institution: Government Laboratory High School & College, Dhaka, Bangladesh.
- Field: General Education.
- User-provided current status: entering Class 8.
- CV shows the institution date range as June 2019 to Present.
- Confirm the current class wording and whether the date range is correct before publishing.

### 17.3 Work experience and affiliations

**TigerHost**
- Title: Owner & Developer.
- Work type: Part-time (shown in one resume version).
- Description in CV: VPS, game server, bot hosting, and web hosting services.
- Responsibilities listed: business operations; development and delivery of hosting services; client acquisition and communication; service management; Linux-based server environments and web hosting infrastructure; technical improvements and hosting-related tools/services.
- Date conflict: two resume PDFs list March-September 2026, while another lists April-August 2026. Do not publish exact months until the owner confirms them. The owner may choose year-only dates in the meantime.

**Void Host**
- Role: Co-Owner.
- Date shown: September 2026 to Present.
- Description and responsibilities: not supplied; leave editable and do not invent.

**HynexCloud**
- Role: Partner & Provider.
- Date shown: April 2026 to Present.
- Description and responsibilities: not supplied; leave editable and do not invent.

### 17.4 Projects

**VM Panel**
- Date shown: May 2026 to Present.
- Description supported by CV: a virtual-machine management panel with multi-node support; first project of this kind for the owner; described as usable and being improved over time.
- Status recommendation: In Progress.
- Technologies, screenshots, repository, live demo, and exact feature list: not supplied; admin fields should remain blank until provided.

**VPS Deploy Discord Bot**
- Date shown: April 2026.
- Description supported by CV: uses LXC to create a VPS within a VM.
- Status: confirm whether completed, prototype, or archived.
- Technologies beyond LXC and the Discord bot context: not supplied.

**Hydraulic Robotic Arm with Crawler Controller**
- Prior owner-provided context: built for a school science fair and achieved 5th place.
- Suggested type: school project / achievement.
- Confirm exact event title, date, and whether the project can be publicly shown before publishing.

### 17.5 Certificates and courses

The CV lists five credentials:

1. Introduction to Cyber Security - Simplilearn; certificate date shown as 10 December 2026; certificate code `11145582`.
2. Gemini Certified Faculty - Google for Education; certificate image prints `12/08/2026` and `12/08/2029` as issue/valid-through dates. Numeric date format must be confirmed before converting to a calendar date.
3. Gemini Certified Student - Google for Education; certificate image prints `08/12/2026` and `08/12/2029` as issue/valid-through dates. Numeric date format must be confirmed before converting to a calendar date.
4. Introduction to Generative AI Studio - Simplilearn; date shown as 9 December 2026; certificate code `11142544`.
5. Introduction to Prompt Engineering with GitHub Copilot - Simplilearn; date shown as 9 December 2026; certificate code `11140624`.

The CV identifies Simplilearn as the issuer for the three course certificates. The two Gemini certificates identify Google for Education. Add verification URLs only when the owner supplies or confirms them. Retain the exact certificate wording. Do not describe the Gemini Certified Faculty title as a faculty employment role.

### 17.6 Languages and professional skills

- Languages listed: Bengali and English. The current CV does not establish a recognised proficiency scale. Show language names only until the owner confirms levels.
- Professional skills listed: Technical Problem-Solving, Client Communication, Business Operations, Independent Learning.
- Technical interests listed: Artificial Intelligence and AI-powered applications, Software and Web Development, Linux and Server Administration, VPS and Web Hosting, API Integration, Automation and DevOps.
- These interests must not be converted into a list of claimed expert-level technical skills without confirmation.

## 18. Open Questions and Data Requiring Owner Confirmation

The product can be built with placeholders and optional fields, but the following should be confirmed before the relevant content is published:

1. Preferred public display name: Mitul, Musaddique, or full name.
2. Current school class and whether to show "entering Class 8" or "Class 8 student".
3. TigerHost exact start and end month (resume versions conflict).
4. Exact numeric date interpretation for both Gemini certificates.
5. Whether Instagram and Discord should be public contact links.
6. Actual hands-on technology list, grouped by programming, frameworks, AI APIs/models, Linux, hosting panels, containers, databases, and DevOps tools.
7. VM Panel repository/demo link, screenshots, stack, supported hypervisors, and confirmed features.
8. VPS Deploy Discord Bot repository/demo, status, and implementation details.
9. Description of responsibilities at Void Host and HynexCloud.
10. Exact school science-fair event name and date for the hydraulic robotic arm achievement.
11. Preferred domain name and hosting/deployment provider.
12. Whether the owner wants a profile photo or prefers a typography-led identity.

Do not block implementation on these answers. Keep all uncertain content editable and unpublished until confirmed.

## 19. Release Plan

### Phase 0 - Content and visual foundation

- Confirm brand name and initial headline.
- Define design tokens, typography, grid, and core components.
- Populate seed records as drafts.
- Create responsive public shell and navigation.

### Phase 1 - MVP public portfolio and CMS

- Homepage, About, Work archive, Project detail, Experience, Certifications, Contact, Resume.
- Owner-only authentication.
- CRUD for profile, links, projects, skills, experience, organizations, education, certificates, achievements, and resume.
- Media library and secure uploads.
- Draft/publish workflow and preview.
- SEO, mobile responsiveness, accessibility, and performance checks.

### Phase 2 - Rich interactions and publishing improvements

- More refined scroll reveals and project hover previews.
- Optional custom cursor on desktop.
- Optional terminal easter egg with a fixed command allowlist.
- Optional Now page and technical notes/blog.
- Optional theme switcher and privacy-conscious analytics.

### Phase 3 - Future enhancements

- Multiple resume variants for different opportunities.
- Project changelog and learning timeline.
- Search across projects, skills, and notes.
- Optional bilingual English/Bangla content.
- Optional public RSS feed for notes.
- Optional export of portfolio content to JSON/Markdown for portability.

## 20. Definition of Done

The first release is complete when:

- Public routes listed as MVP are implemented and responsive.
- All public content is sourced from CMS/database records.
- The admin is owner-only and protected server-side.
- Projects, skills, affiliations, education, certificates, achievements, media, and resume can be managed without code edits.
- Drafts are never returned by public queries.
- Certificate and CV uploads work with appropriate access control.
- Contact messages are stored securely and spam controls are enabled.
- Current CV download can be replaced from admin.
- No false skills, fake statistics, fake testimonials, or unsupported employment claims are present.
- Keyboard, reduced-motion, mobile, and basic screen-reader checks pass.
- Production deployment, environment variables, backup, and restore instructions are documented.
- Owner has reviewed and approved all content that is published.

## 21. Implementation Notes for AI Coding Agents

- Treat this PRD as the source of product requirements. Do not invent missing personal data.
- Build the CMS and database model before hard-coding all page copy. Seed content as draft records.
- Keep visual components separate from content data and server-side access logic.
- Use TypeScript types or schemas for every CMS entity and validate inputs at server boundaries.
- Implement authorization before building admin mutation screens.
- Keep public queries limited to published content and explicitly public media.
- Build accessible baseline interactions first; add animation after core content and navigation work.
- Do not execute terminal commands from the portfolio UI. The terminal easter egg is a client-side simulation only.
- Add tests for auth guards, publishing visibility, file access, contact validation, and current-resume selection.
- Document local setup, environment variables, migrations, storage buckets, deployment, backups, and admin bootstrap.

## 22. Reference Links

- Porteix: https://porteix.framer.website/
- Patrick Jane: https://patrickjane.framer.website/
- Niko Underwood: https://nikounderwood.framer.website/
- RURI: https://ruri.framer.media/
- Mavvi: https://mavvi.framer.website/
- Ava Moreno: https://free-function-721206.framer.app/
- Theo Nolan: https://theoportfolio.framer.photos/
- Portfolite: https://portfolite.framer.website/
- LaunchFolio: https://launchfolio.framer.website/
- Juno Reyes: https://junoreyes.framer.website/
- Sunroom: https://sunroomtemplate.framer.website/
- Jorge: https://jorge-template.framer.website/
- Billie Duvalle: https://billie-duvalle.framer.website/
- ItsMe Dragon: https://itsmedragon.netlify.app/
- Flamé: https://flame.hynexcloud.online/
- Prajwal Deep: https://prajwaaldeepgeddada.vercel.app/

---

**End of PRD.**
