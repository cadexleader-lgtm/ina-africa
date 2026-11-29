-- =====================================================================
-- INA-AFRICA : paiement en ligne par FedaPay (demande du 29/11/2026).
--
-- Ajoute FedaPay à la liste des prestataires de paiement. Nécessaire
-- seulement pour les VRAIS dons (mode réel) : en mode test, rien n'est
-- enregistré dans la base.
-- =====================================================================

alter type public.payment_provider add value if not exists 'fedapay';
