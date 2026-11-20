-- Job photos become objects with an id (to delete one) and a small copy for the photo card:
-- "/images/jobs/lawn-care-before.webp" →
-- {"id":"lawn-care-before","src":"/images/jobs/lawn-care-before.webp","thumb":"/images/jobs/thumbs/lawn-care-before.webp"}.
-- Every stored photo so far is a demo file in /images/jobs (there was no upload).
UPDATE tpl_jobs SET photos = json_object(
  'before', json((
    SELECT json_group_array(json_object(
      'id', replace(replace(value, '/images/jobs/', ''), '.webp', ''),
      'src', value,
      'thumb', replace(value, '/images/jobs/', '/images/jobs/thumbs/')))
    FROM json_each(tpl_jobs.photos, '$.before'))),
  'after', json((
    SELECT json_group_array(json_object(
      'id', replace(replace(value, '/images/jobs/', ''), '.webp', ''),
      'src', value,
      'thumb', replace(value, '/images/jobs/', '/images/jobs/thumbs/')))
    FROM json_each(tpl_jobs.photos, '$.after')))
)
WHERE photos <> '{"before":[],"after":[]}';

UPDATE jobs SET photos = json_object(
  'before', json((
    SELECT json_group_array(json_object(
      'id', replace(replace(value, '/images/jobs/', ''), '.webp', ''),
      'src', value,
      'thumb', replace(value, '/images/jobs/', '/images/jobs/thumbs/')))
    FROM json_each(jobs.photos, '$.before'))),
  'after', json((
    SELECT json_group_array(json_object(
      'id', replace(replace(value, '/images/jobs/', ''), '.webp', ''),
      'src', value,
      'thumb', replace(value, '/images/jobs/', '/images/jobs/thumbs/')))
    FROM json_each(jobs.photos, '$.after')))
)
WHERE photos <> '{"before":[],"after":[]}';
