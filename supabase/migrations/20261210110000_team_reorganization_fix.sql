-- =====================================================================
-- INA-AFRICA — Correctif de la réorganisation du 10/12/2026.
-- En production, les fiches de AKAKPOVI et de ALINDIN ne portent pas
-- exactement le nom attendu par 20261210100000 : elles ont été masquées au
-- lieu d'être affichées. On les retrouve par leur nom de famille (si
-- plusieurs fiches portent ce nom : celle qui a une photo, puis la plus
-- récemment modifiée) et on les affiche à leur place.
-- Peut être relancé sans risque.
-- =====================================================================
with pick as (
  select distinct on (v.ord) t.id, v.position, v.team_group, v.ord
  from (values
    ('AKAKPOVI%', 'Responsable de la promotion humaine et du développement socioculturel', 'conseil_administration', 40),
    ('ALINDIN%', 'Secrétaire générale du conseil de surveillance', 'conseil_surveillance', 60)
  ) as v(pattern, position, team_group, ord)
  join public.team_members t on upper(t.full_name) like v.pattern
  order by v.ord, (t.photo_path is not null) desc, t.updated_at desc
)
update public.team_members t
set position = pick.position, team_group = pick.team_group, display_order = pick.ord, is_active = true
from pick
where t.id = pick.id;
