insert into public.profiles (
  id,
  display_name,
  full_name,
  headline,
  summary,
  bio,
  location,
  email_public,
  current_focus,
  is_published,
  seo_title,
  seo_description
)
values (
  '10000000-0000-4000-8000-000000000001',
  'Mitul',
  'Md. Musaddique Alam Khandaker',
  'Student developer building across software, AI and infrastructure.',
  'I learn by building practical software, exploring AI applications, and understanding the infrastructure that keeps systems running.',
  'A student developer focused on practical software, AI applications, and Linux infrastructure.',
  'Dhaka, Bangladesh',
  'mitul.khandaker123@gmail.com',
  'AI applications, software development and Linux infrastructure',
  false,
  'Mitul — Student Developer',
  'Mitul is a student developer exploring software, AI applications, and infrastructure through practical builds.'
)
on conflict (id) do nothing;

insert into public.profile_links (id, profile_id, label, url, kind, sort_order, is_public)
values
  ('11000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'GitHub', 'https://github.com/Mitul636', 'github', 0, false),
  ('11000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'Email', 'mailto:mitul.khandaker123@gmail.com', 'email', 1, false),
  ('11000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'Instagram', 'https://instagram.com/mitul_khandaker.error', 'instagram', 2, false),
  ('11000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000001', 'Discord', 'mitul_playzop', 'discord', 3, false)
on conflict (id) do nothing;

insert into public.focus_areas (id, title, description, sort_order, publication_status)
values
  ('12000000-0000-4000-8000-000000000001', 'Software & web development', 'Turning ideas and learning goals into useful, understandable software experiences.', 0, 'draft'),
  ('12000000-0000-4000-8000-000000000002', 'AI-powered applications', 'Exploring generative AI and model integration through practical, responsible experiments.', 1, 'draft'),
  ('12000000-0000-4000-8000-000000000003', 'Linux & infrastructure', 'Understanding virtual machines, hosting environments, and server administration hands-on.', 2, 'draft'),
  ('12000000-0000-4000-8000-000000000004', 'Automation & APIs', 'Reducing repetitive work and connecting tools through focused automation and API integration.', 3, 'draft')
on conflict (id) do nothing;

insert into public.project_categories (id, name, slug, description, sort_order, is_public)
values
  ('13000000-0000-4000-8000-000000000001', 'Infrastructure', 'infrastructure', 'Hosting, server, and infrastructure projects.', 0, false),
  ('13000000-0000-4000-8000-000000000002', 'School Project', 'school-project', 'Projects created for school and educational activities.', 1, false)
on conflict (id) do nothing;

insert into public.projects (
  id,
  title,
  slug,
  subtitle,
  summary,
  problem,
  solution,
  contribution,
  status,
  start_date,
  date_display_text,
  date_precision,
  is_featured,
  publication_status,
  sort_order,
  admin_note
)
values
  (
    '14000000-0000-4000-8000-000000000001',
    'VM Panel',
    'vm-panel',
    'Multi-node virtual-machine management, built through hands-on learning.',
    'A virtual-machine management panel with multi-node support, built and refined as a practical hosting project.',
    'Managing virtual machines across multiple nodes requires a clear and practical control experience.',
    'VM Panel is a virtual-machine management panel designed around multi-node support and continued improvement through use.',
    'This is the first project of its kind that I have built, and I am developing it through practical iteration.',
    'in_progress',
    '2026-05-01',
    'May 2026',
    'month',
    false,
    'draft',
    0,
    'Technologies, screenshots, repository, live demo, and exact feature list require owner confirmation.'
  ),
  (
    '14000000-0000-4000-8000-000000000002',
    'VPS Deploy Discord Bot',
    'vps-deploy-discord-bot',
    null,
    'A Discord bot that uses LXC to create a VPS within a virtual machine.',
    null,
    'Uses LXC to create a VPS within a VM.',
    null,
    'prototype',
    '2026-04-01',
    'April 2026',
    'month',
    false,
    'draft',
    1,
    'Confirm whether the project is completed, prototype, or archived before publishing.'
  ),
  (
    '14000000-0000-4000-8000-000000000003',
    'Hydraulic Robotic Arm with Crawler Controller',
    'hydraulic-robotic-arm',
    null,
    'A school science-fair project combining a hydraulic robotic arm with a crawler controller.',
    null,
    null,
    'Built for a school science fair.',
    'completed',
    null,
    null,
    null,
    false,
    'draft',
    2,
    'Confirm the exact event title, date, public visibility, and final status before publishing.'
  )
on conflict (id) do nothing;

insert into public.project_category_links (project_id, category_id)
values
  ('14000000-0000-4000-8000-000000000001', '13000000-0000-4000-8000-000000000001'),
  ('14000000-0000-4000-8000-000000000003', '13000000-0000-4000-8000-000000000002')
on conflict do nothing;

insert into public.experience (
  id,
  organization_name,
  role_title,
  work_type,
  start_date,
  end_date,
  date_display_text,
  date_precision,
  is_current,
  description,
  responsibilities,
  publication_status,
  sort_order,
  admin_note
)
values (
  '15000000-0000-4000-8000-000000000001',
  'TigerHost',
  'Owner & Developer',
  'part_time',
  null,
  null,
  '2026',
  'year',
  false,
  'VPS, game server, bot hosting, and web hosting services.',
  '["Business operations", "Development and delivery of hosting services", "Client acquisition and communication", "Service management", "Linux-based server environments and web hosting infrastructure", "Technical improvements and hosting-related tools/services"]'::jsonb,
  'draft',
  0,
  'Resume versions conflict between March-September 2026 and April-August 2026. Exact months require owner confirmation.'
)
on conflict (id) do nothing;

insert into public.organizations (
  id,
  name,
  role_title,
  relationship_type,
  start_date,
  date_display_text,
  date_precision,
  is_current,
  description,
  publication_status,
  sort_order,
  admin_note
)
values
  (
    '16000000-0000-4000-8000-000000000001',
    'Void Host',
    'Co-Owner',
    'co_owner',
    '2026-09-01',
    'September 2026 — Present',
    'month',
    true,
    null,
    'draft',
    0,
    'Description and responsibilities were not supplied.'
  ),
  (
    '16000000-0000-4000-8000-000000000002',
    'HynexCloud',
    'Partner & Provider',
    'partner',
    '2026-04-01',
    'April 2026 — Present',
    'month',
    true,
    null,
    'draft',
    1,
    'Description and responsibilities were not supplied.'
  )
on conflict (id) do nothing;

insert into public.education (
  id,
  institution,
  level,
  field_of_study,
  location,
  start_date,
  date_display_text,
  date_precision,
  is_current,
  publication_status,
  sort_order,
  admin_note
)
values (
  '17000000-0000-4000-8000-000000000001',
  'Government Laboratory High School & College',
  'Entering Class 8',
  'General Education',
  'Dhaka, Bangladesh',
  '2019-06-01',
  'June 2019 — Present',
  'month',
  true,
  'draft',
  0,
  'Confirm whether the public wording should be entering Class 8 or Class 8 student and verify the date range.'
)
on conflict (id) do nothing;

insert into public.certifications (
  id,
  title,
  issuer,
  issue_date,
  date_display_text,
  date_precision,
  credential_id,
  description,
  status,
  publication_status,
  sort_order,
  admin_note
)
values
  ('18000000-0000-4000-8000-000000000001', 'Introduction to Cyber Security', 'Simplilearn', '2026-12-10', '10 December 2026', 'day', '11145582', null, 'completed', 'draft', 0, null),
  ('18000000-0000-4000-8000-000000000002', 'Gemini Certified Faculty', 'Google for Education', null, '12/08/2026', 'ambiguous', null, null, 'completed', 'draft', 1, 'Confirm whether 12/08/2026 is 12 August 2026 or 12 December 2026. The image also shows 12/08/2029 as valid through.'),
  ('18000000-0000-4000-8000-000000000003', 'Gemini Certified Student', 'Google for Education', null, '08/12/2026', 'ambiguous', null, null, 'completed', 'draft', 2, 'Confirm whether 08/12/2026 is 8 December 2026 or 8 August 2026. The image also shows 08/12/2029 as valid through.'),
  ('18000000-0000-4000-8000-000000000004', 'Introduction to Generative AI Studio', 'Simplilearn', '2026-12-09', '9 December 2026', 'day', '11142544', null, 'completed', 'draft', 3, null),
  ('18000000-0000-4000-8000-000000000005', 'Introduction to Prompt Engineering with GitHub Copilot', 'Simplilearn', '2026-12-09', '9 December 2026', 'day', '11140624', null, 'completed', 'draft', 4, null)
on conflict (id) do nothing;

insert into public.achievements (
  id,
  title,
  event_name,
  issuer_or_organizer,
  date,
  result,
  description,
  related_project_id,
  publication_status,
  sort_order,
  admin_note
)
values (
  '19000000-0000-4000-8000-000000000001',
  'Fifth place — Hydraulic Robotic Arm with Crawler Controller',
  null,
  null,
  null,
  '5th place',
  'Built for a school science fair.',
  '14000000-0000-4000-8000-000000000003',
  'draft',
  0,
  'Confirm the exact event title and date before publishing.'
)
on conflict (id) do nothing;

insert into public.site_settings (setting_key, setting_value, is_public)
values
  ('theme', '{"default":"dark"}'::jsonb, false),
  ('features', '{"terminal":false,"nowPage":false,"notes":false}'::jsonb, false),
  ('seo', '{"siteName":"Mitul","twitterHandle":null}'::jsonb, false)
on conflict (setting_key) do nothing;
