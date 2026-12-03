-- =====================================================================
-- INA-AFRICA : intitulés officiels des 8 domaines d'intervention
-- (transmis par l'ONG le 03/12/2026). Seuls les titres changent (et le
-- résumé du domaine santé) : descriptions et photos saisies sont gardées.
-- =====================================================================
insert into public.action_areas (title, slug, summary, is_active, display_order) values
  ('Promotion de la santé et accès à l''information sanitaire pour le bien-être des populations', 'sante',
   'Promotion de la santé et sensibilisation des populations, en contribution aux Objectifs de développement durable (ODD).',
   true, 8)
on conflict (slug) do update set summary = excluded.summary;

update public.action_areas a
   set title = v.title, display_order = v.ord, is_active = true
  from (values
    ('formation', 'Formation', 1),
    ('intermediation', 'Action d''intermédiation', 2),
    ('autonomisation-economique-des-femmes', 'Appui à l''autonomisation économique des femmes', 3),
    ('insertion-socio-professionnelle', 'Apprentissage et insertion socio-professionnelle des femmes, des jeunes et des personnes en situation de handicap', 4),
    ('lutte-contre-le-travail-des-enfants', 'Lutte contre le travail des enfants dans les mines et carrières, les BTP et les activités marchandes', 5),
    ('sauvegarde-de-l-environnement', 'Sauvegarde de l''environnement', 6),
    ('lutte-contre-le-rechauffement-climatique', 'Lutte contre le réchauffement climatique', 7),
    ('sante', 'Promotion de la santé et accès à l''information sanitaire pour le bien-être des populations', 8)
  ) as v(slug, title, ord)
 where a.slug = v.slug;
