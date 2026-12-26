-- Chat links ("instagram.com/direct/t/...") were read as usernames, so people reached that way were filed as one person.
-- Puts each message back with its own business. Nothing is removed. Safe to run twice.
WITH bad AS (
  SELECT id, owner_id, channel, business, trim(regexp_replace(regexp_replace(replace(lower(business), '&', 'and'), '[''’]', '', 'g'), '[^a-z0-9]+', ' ', 'g')) AS name FROM public.bot_events
  WHERE person_key ~ '^[a-z_]+:(direct|messages|t|groups|p|people|pages|profile\.php|share|in|company)$' AND business <> ''
), good AS (
  SELECT owner_id, channel, trim(regexp_replace(regexp_replace(replace(lower(business), '&', 'and'), '[''’]', '', 'g'), '[^a-z0-9]+', ' ', 'g')) AS name, min(person_key) AS person_key FROM public.bot_events
  WHERE person_key <> '' AND person_key NOT LIKE 'b:%' AND person_key !~ '^[a-z_]+:(direct|messages|t|groups|p|people|pages|profile\.php|share|in|company)$' GROUP BY 1, 2, 3 HAVING count(DISTINCT person_key) = 1
)
UPDATE public.bot_events e SET person_key = coalesce(g.person_key, 'b:' || trim(regexp_replace(replace(lower(b.business), '&', 'and'), '[^a-z0-9]+', ' ', 'g'))),
  contact_id = (SELECT c.id FROM public.contacts c WHERE c.owner_id = e.owner_id AND trim(regexp_replace(regexp_replace(replace(lower(c.company), '&', 'and'), '[''’]', '', 'g'), '[^a-z0-9]+', ' ', 'g')) = b.name ORDER BY c.created_at LIMIT 1)
FROM bad b LEFT JOIN good g ON g.owner_id = b.owner_id AND g.channel = b.channel AND g.name = b.name WHERE e.id = b.id;

-- Everyone who wrote back is a contact.
INSERT INTO public.contacts (owner_id, first_name, company, email, status, source, notes)
SELECT DISTINCT ON (e.owner_id, e.person_key) e.owner_id, '', e.business, '', 'prospect', 'Grok: ' || initcap(e.channel), 'Added when they replied.' FROM public.bot_events e
WHERE e.kind = 'reply' AND e.contact_id IS NULL AND e.business <> '' ORDER BY e.owner_id, e.person_key, e.occurred_at;
UPDATE public.bot_events e SET contact_id = c.id FROM public.contacts c WHERE e.contact_id IS NULL AND e.person_key <> '' AND c.owner_id = e.owner_id AND c.source LIKE 'Grok:%' AND e.kind <> 'post'
  AND trim(regexp_replace(regexp_replace(replace(lower(c.company), '&', 'and'), '[''’]', '', 'g'), '[^a-z0-9]+', ' ', 'g')) = trim(regexp_replace(regexp_replace(replace(lower(e.business), '&', 'and'), '[''’]', '', 'g'), '[^a-z0-9]+', ' ', 'g')) AND trim(regexp_replace(regexp_replace(replace(lower(e.business), '&', 'and'), '[''’]', '', 'g'), '[^a-z0-9]+', ' ', 'g')) <> '';

-- The username saved on those contacts was the link's first word.
UPDATE public.contacts c SET instagram = coalesce((SELECT substr(min(e.person_key), 11) FROM public.bot_events e WHERE e.owner_id = c.owner_id AND e.contact_id = c.id AND e.person_key LIKE 'instagram:%'), '') WHERE c.source LIKE 'Grok:%' AND c.instagram IN ('direct', 'p', 'reel');
UPDATE public.contacts c SET facebook = coalesce((SELECT substr(min(e.person_key), 10) FROM public.bot_events e WHERE e.owner_id = c.owner_id AND e.contact_id = c.id AND e.person_key LIKE 'facebook:%'), '') WHERE c.source LIKE 'Grok:%' AND c.facebook IN ('messages', 'people', 'p', 'pages', 'profile.php', 'groups');
