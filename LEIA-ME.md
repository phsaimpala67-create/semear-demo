# Comunidade Cristã Semear: protótipo para aprovação

Projeto estático (HTML, CSS e JS), sem build e sem dependências.
É uma demonstração: os dados ficam no navegador de quem usa (localStorage).
O projeto final troca isso por Firebase (Authentication e Firestore).

## Páginas

- `/` site público
- `/painel/` painel simulado (sem login)

Mude algo no painel e abra o site no mesmo aparelho para ver o resultado.

## Publicar na Vercel

Sem configuração: framework "Other", sem comando de build, diretório raiz.
O `vercel.json` já pede aos buscadores para não indexar a demonstração.

## Trocar a foto do topo

Substitua `img/hero.jpg`, mantendo o nome do arquivo.
Use a foto original, com pelo menos 2400 px de largura. Depois de trocar,
vale comprimir para ficar abaixo de uns 500 KB sem perder nitidez.
O enquadramento é ajustado em `css/site.css`, na linha `object-position`.

## Ver os estados especiais do site

- `/?missoes=1` simula o último domingo do mês (aviso de missões, sem transmissão)
- `/?aovivo=1` simula o culto ao vivo (botão "Assistir ao vivo")

## O que é de exemplo

Os eventos "Cantata" e "Culto de jovens" estão sem data e marcados como exemplo.
