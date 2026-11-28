-- Fotos do projeto nas avaliações: o site parou de aceitar e de mostrar em 2026-11-28 (só a foto de
-- perfil ficou). A coluna não é mais lida nem gravada.
-- Rodar DEPOIS do deploy do código sem `shots`: o código antigo ainda lê a coluna na listagem, e
-- tirá-la antes derrubaria as avaliações do site até o deploy.
alter table reviews drop column if exists shots;
