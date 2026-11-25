-- Photos the visitor adds live in their browser now. References to uploads (ids "pho_…") are
-- dropped from the jobs; demo photos stay.
UPDATE jobs SET photos = json_object(
  'before', json((
    SELECT json_group_array(json(value))
      FILTER (WHERE json_extract(value, '$.id') NOT LIKE 'pho\_%' ESCAPE '\')
    FROM json_each(jobs.photos, '$.before'))),
  'after', json((
    SELECT json_group_array(json(value))
      FILTER (WHERE json_extract(value, '$.id') NOT LIKE 'pho\_%' ESCAPE '\')
    FROM json_each(jobs.photos, '$.after')))
)
WHERE instr(photos, '"pho_') > 0;
