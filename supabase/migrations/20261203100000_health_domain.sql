-- =====================================================================
-- INA-AFRICA : 8e domaine d'intervention « Santé » (demande du 01/12/2026).
-- Texte tiré des objectifs et des actions de l'ONG, à valider par l'ONG
-- (modifiable dans Contenus → Domaines). Ne remplace rien si le domaine
-- existe déjà.
-- =====================================================================
insert into public.action_areas (title, slug, summary, is_active, display_order) values
  ('Santé', 'sante',
   'Informer et sensibiliser les populations pour qu''elles prennent soin de leur santé, notamment la santé sexuelle et reproductive.',
   true, 8)
on conflict (slug) do nothing;
