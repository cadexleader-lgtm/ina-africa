-- =====================================================================
-- INA-AFRICA : siège à « Agla kanglouè, Cotonou, Bénin » (confirmé le
-- 27/12/2026), la même adresse que la fiche Google de l'ONG. Une seule
-- adresse partout : site, fiche Google, annuaires.
-- Ne remplace que l'ancienne adresse (Agla Petit-Château) : une adresse
-- saisie depuis l'administration n'est jamais écrasée.
-- =====================================================================
update public.site_settings
set address = E'Agla kanglouè\nCotonou, Bénin'
where id = 1 and address like 'Agla Petit-Ch%teau%';
