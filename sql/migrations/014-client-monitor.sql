-- Monitor dos sites (/api/monitor, a cada 5 min): o cliente escolhido na ficha tem o site checado
-- e avisa no ntfy quando cai. Desligado por padrão. Rodar ANTES do deploy: o código novo lê a coluna.
alter table clients add column if not exists monitor boolean not null default false;
