-- =====================================================================
-- INA-AFRICA — Coordonnées bancaires transmises par l'ONG (RIB officiel
-- BANGE BANK Bénin, 04/12/2026) : don par virement bancaire.
--  * RIB national : BJ184 (banque) 01002 (agence) 000121251001 (compte) 87 (clé) ;
--  * IBAN international (28 caractères) = « BJ66 » + RIB national, clé ISO 13616
--    calculée et vérifiée (le RIB imprimé omet ce préfixe) ;
--  * BIC/SWIFT : CCEIBJBJ.
-- Ajouté seulement si aucun virement bancaire n'a déjà été saisi dans
-- l'administration. Peut être relancé sans risque.
-- =====================================================================
update public.site_settings
set offline_donation_instructions = offline_donation_instructions || jsonb_build_array(jsonb_build_object(
  'method', 'bank_transfer',
  'label', 'BANGE BANK Bénin',
  'holder', 'INA-AFRICA',
  'number', 'BJ66 BJ18 4010 0200 0121 2510 0187',
  'note', 'RIB : BJ184 01002 000121251001 87' || chr(10) || 'BIC/SWIFT : CCEIBJBJ' || chr(10) || 'Motif du virement : « Don » et votre nom.'
))
where id = 1
  and not offline_donation_instructions @> '[{"method": "bank_transfer"}]'::jsonb;
