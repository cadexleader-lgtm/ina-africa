-- Équipe, coordonnées, dons directs et partenaires transmis par l'ONG.
begin;

select tests.ok((select count(*) = 7 from public.team_members where is_active), '7 membres de l''équipe sont publiés (réorganisation du 10/12/2026)');
select tests.ok((select count(*) = 18 from public.team_members), 'Les autres membres sont masqués, pas supprimés');
select tests.ok((select string_agg(full_name, ' | ' order by display_order) from public.team_members where is_active)
  = 'DJOSSOU Wilfried | AGBAHOUNDO Wilfrid | KOUASSI Mewemahuwon Chantal | AKAKPOVI Bertille Lucresse Amélévi | CHETAN Biwegnon Raoul | ALINDIN Donan Jaelle | HOUNDO Koffi Zacharie',
  'Ordre d''affichage des 7 membres');
select tests.ok((select position = 'Président fondateur' and team_group = 'conseil_administration' from public.team_members where full_name = 'DJOSSOU Wilfried'),
  'DJOSSOU Wilfried, président fondateur');
select tests.ok((select position = 'Secrétaire général' and is_active from public.team_members where full_name = 'AGBAHOUNDO Wilfrid'),
  'AGBAHOUNDO Wilfrid, secrétaire général');
select tests.ok((select count(*) = 2 from public.team_members where is_active and team_group = 'conseil_surveillance'), '2 membres affichés au conseil de surveillance');
select tests.ok((select count(*) = 0 from public.team_members where is_active and team_group in ('adjoints', 'conseillers')),
  'Adjoints et conseillers masqués');
select tests.ok((select count(*) = 3 from public.team_members where team_group = 'conseil_surveillance'), '3 membres au conseil de surveillance');
select tests.ok((select team_group = 'conseil_communication' from public.team_members where full_name = 'HOUNDO Koffi Zacharie'),
  'HOUNDO Koffi Zacharie est au conseil de communication');
select tests.ok((select count(*) = 3 from public.team_members where team_group = 'adjoints'), '3 adjoints aux membres de l''administration');
select tests.ok((select count(*) = 1 from public.team_members where team_group = 'conseillers'), '1 conseiller');
select tests.fails($$ update public.team_members set team_group = 'bureau' where full_name = 'BESSAN Guy' $$,
  'Une instance inconnue est refusée', '23514');
select tests.ok((select bio like '%(convocations, procès-verbaux, rapports)%' from public.team_members where full_name = 'TOFFA Clotilde Kinvemi'),
  'La fonction de la secrétaire générale est mise à jour');
select tests.ok((select contact_email = 'onginaafrica@gmail.com' and whatsapp_number = '+2290194340455'
  and donation_min_amount = 100 and donation_suggested_amounts = array[2000, 5000, 10000]::bigint[]
  and jsonb_array_length(offline_donation_instructions) = 3 and social_links ? 'tiktok'
  from public.site_settings where id = 1), 'Coordonnées et dons directs renseignés');
select tests.ok((select offline_donation_instructions @> '[{"label": "Moov Money", "number": "01 94 34 04 55"}]'::jsonb
  and not offline_donation_instructions @> '[{"number": "01 94 84 04 55"}]'::jsonb
  from public.site_settings where id = 1), 'Numéro Moov Money corrigé (01 94 34 04 55)');
select tests.ok((select offline_donation_instructions @> '[{"method": "bank_transfer", "holder": "INA-AFRICA", "number": "BJ66 BJ18 4010 0200 0121 2510 0187"}]'::jsonb
  from public.site_settings where id = 1), 'Virement bancaire BANGE BANK Bénin renseigné (IBAN international)');
select tests.ok((select coalesce(about_history, '') !~ '[DdQq]u?[''’]INA' from public.site_settings where id = 1),
  'Pas d''élision devant INA-AFRICA dans l''historique');
select tests.ok((select count(*) = 7 from public.partners where is_active), '7 partenaires et sponsors publiés');

set local role anon;
select tests.logout();
select tests.ok((select count(*) = 7 from public.team_members), 'Les visiteurs voient les 7 membres publiés, pas les membres masqués');
select tests.ok((select count(*) = 7 from public.partners), 'Les visiteurs voient les 7 partenaires');
reset role;

rollback;
