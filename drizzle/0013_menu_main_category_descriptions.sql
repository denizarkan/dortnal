ALTER TABLE "dortnal"."menu_main_categories" ADD COLUMN "description_tr" text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE "dortnal"."menu_main_categories" ADD COLUMN "description_en" text DEFAULT '' NOT NULL;
--> statement-breakpoint
UPDATE "dortnal"."menu_main_categories" AS mc
SET
  "description_tr" = COALESCE((
    SELECT string_agg(d.val, E'\n\n' ORDER BY d.first_sort)
    FROM (
      SELECT trim(c.description_tr) AS val, MIN(c.sort_order) AS first_sort
      FROM "dortnal"."menu_categories" c
      WHERE c.main_category_id = mc.id AND trim(c.description_tr) <> ''
      GROUP BY trim(c.description_tr)
    ) d
  ), ''),
  "description_en" = COALESCE((
    SELECT string_agg(d.val, E'\n\n' ORDER BY d.first_sort)
    FROM (
      SELECT trim(c.description_en) AS val, MIN(c.sort_order) AS first_sort
      FROM "dortnal"."menu_categories" c
      WHERE c.main_category_id = mc.id AND trim(c.description_en) <> ''
      GROUP BY trim(c.description_en)
    ) d
  ), '')
WHERE mc.description_tr = '' AND mc.description_en = '';
