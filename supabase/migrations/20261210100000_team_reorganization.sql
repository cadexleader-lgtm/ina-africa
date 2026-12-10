-- =====================================================================
-- INA-AFRICA — Réorganisation des instances (demande de l'ONG, 10/12/2026).
-- Seuls 7 membres restent affichés sur le site, dans cet ordre :
--   Conseil d'administration : président fondateur, secrétaire général,
--   trésorière générale, responsable de la promotion humaine et du
--   développement socioculturel ;
--   Conseil de surveillance : président, secrétaire générale ;
--   Conseil de communication : information et porte-parole.
-- Les autres membres sont MASQUÉS (is_active = false), PAS supprimés : ils
-- font toujours partie de l'ONG et l'administration peut les republier.
-- Peut être relancé sans risque.
-- =====================================================================

-- Nouveau membre : AGBAHOUNDO Wilfrid, secrétaire général (mission du poste
-- reprise de la description déjà transmise par l'ONG).
insert into public.team_members (full_name, position, bio, team_group, display_order, is_active)
select 'AGBAHOUNDO Wilfrid', 'Secrétaire général',
  'Assure le secrétariat de l''Assemblée générale et du conseil d''administration (convocations, procès-verbaux, rapports). Gère le courrier, archive la mémoire de l''ONG et met en œuvre son plan de communication.',
  'conseil_administration', 20, true
where not exists (select 1 from public.team_members where full_name = 'AGBAHOUNDO Wilfrid');

-- Intitulés, instances et ordre des 7 membres affichés.
update public.team_members t
set position = v.position, team_group = v.team_group, display_order = v.ord, is_active = true
from (values
  ('DJOSSOU Wilfried', 'Président fondateur', 'conseil_administration', 10),
  ('AGBAHOUNDO Wilfrid', 'Secrétaire général', 'conseil_administration', 20),
  ('KOUASSI Mewemahuwon Chantal', 'Trésorière générale', 'conseil_administration', 30),
  ('AKAKPOVI Bertille Lucresse Amélévi', 'Responsable de la promotion humaine et du développement socioculturel', 'conseil_administration', 40),
  ('CHETAN Biwegnon Raoul', 'Président du conseil de surveillance', 'conseil_surveillance', 50),
  ('ALINDIN Donan Jaelle', 'Secrétaire générale du conseil de surveillance', 'conseil_surveillance', 60),
  ('HOUNDO Koffi Zacharie', 'Information et porte-parole', 'conseil_communication', 70)
) as v(full_name, position, team_group, ord)
where t.full_name = v.full_name;

-- Nouvelle mission (à faire valider par l'ONG), seulement si l'ancienne description est encore en place.
update public.team_members
set bio = 'Conçoit, coordonne et met en œuvre les projets et activités de promotion humaine et de développement socioculturel de l''ONG.'
where full_name = 'AKAKPOVI Bertille Lucresse Amélévi'
  and bio = 'Conçoit, coordonne et met en œuvre des projets et activités au profit des femmes.';

-- Tous les autres membres sont masqués (jamais supprimés).
update public.team_members
set is_active = false
where full_name not in (
  'DJOSSOU Wilfried', 'AGBAHOUNDO Wilfrid', 'KOUASSI Mewemahuwon Chantal', 'AKAKPOVI Bertille Lucresse Amélévi',
  'CHETAN Biwegnon Raoul', 'ALINDIN Donan Jaelle', 'HOUNDO Koffi Zacharie'
);
