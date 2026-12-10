-- =====================================================================
-- INA-AFRICA — 2e correctif de la réorganisation du 10/12/2026.
-- 20261210110000 cherchait les noms COMMENÇANT par AKAKPOVI / ALINDIN et
-- n'a rien trouvé en production. Ici :
--  - le nom de famille est cherché n'importe où dans le nom (prénom d'abord,
--    espaces en trop, minuscules) ; si plusieurs fiches : celle qui a une
--    photo, puis la plus récemment modifiée ;
--  - si aucune fiche ne porte ce nom (supprimée), elle est recréée avec le
--    nom transmis par l'ONG le 10/12/2026.
-- Peut être relancé sans risque (aucun doublon : la recréation n'a lieu que
-- si aucune fiche ne porte le nom).
-- =====================================================================
with v(pattern, full_name, position, team_group, ord, bio) as (
  values
    ('%AKAKPOVI%', 'AKAKPOVI Lucrèce A.', 'Responsable de la promotion humaine et du développement socioculturel',
     'conseil_administration', 40,
     'Conçoit, coordonne et met en œuvre les projets et activités de promotion humaine et de développement socioculturel de l''ONG.'),
    ('%ALINDIN%', 'ALINDIN Donan Jaelle', 'Secrétaire générale du conseil de surveillance',
     'conseil_surveillance', 60,
     'Garante de la bonne organisation administrative et de la traçabilité des travaux du conseil de surveillance.')
),
pick as (
  select distinct on (v.ord) t.id, v.position, v.team_group, v.ord
  from v
  join public.team_members t on upper(btrim(t.full_name)) like v.pattern
  order by v.ord, (t.photo_path is not null) desc, t.updated_at desc
),
updated as (
  update public.team_members t
  set position = pick.position, team_group = pick.team_group, display_order = pick.ord, is_active = true
  from pick
  where t.id = pick.id
  returning t.id
)
insert into public.team_members (full_name, position, bio, team_group, display_order, is_active)
select v.full_name, v.position, v.bio, v.team_group, v.ord, true
from v
where not exists (select 1 from public.team_members t where upper(btrim(t.full_name)) like v.pattern);
