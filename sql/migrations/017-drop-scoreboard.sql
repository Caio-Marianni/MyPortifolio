-- Placar saiu do painel em 2026-12-04 e virou projeto próprio (fora deste repo). A tabela nunca
-- recebeu evento (o EVENTS_TOKEN não chegou a ser configurado) e nenhum projeto tinha delivered_on.
-- Rodar DEPOIS do deploy do código sem o placar: o código antigo ainda grava `delivered_on` ao
-- criar, avançar e editar projeto, e tirar a coluna antes quebraria a ficha do cliente até o deploy.
drop table if exists life_events;
alter table projects drop column if exists delivered_on;
