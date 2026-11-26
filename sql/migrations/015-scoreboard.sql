-- Placar (/admin/placar). O que chega do celular por /api/eventos: treino, passos, gasto. `amount`
-- depende do tipo — minutos do treino (vazio = não mediu), passos do dia, centavos do gasto. `raw`
-- guarda o texto original (a notificação do banco, por exemplo) pra reprocessar se o leitor mudar.
create table if not exists life_events (
  id          serial primary key,
  kind        text        not null,
  amount      int         check (amount >= 0),
  label       text,
  raw         text,
  happened_at timestamptz not null default now()
);

-- O dia em que o projeto virou "Entregue": o placar conta as entregas da semana. Os já entregues
-- ficam sem data — só conta daqui pra frente.
alter table projects add column if not exists delivered_on date;
