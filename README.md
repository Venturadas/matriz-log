# Matriz Log — Painel de frota (demonstração)

CRUD de caminhões: cadastrar, consultar (por placa, marca, modelo, motorista ou empresa), editar e remover.
Empresa e dados fictícios.

> ⏳ **Site no ar:** https://matriz-log.onrender.com
> Hospedado no plano grátis do Render: depois de um tempo sem acesso o servidor "dorme",
> e a primeira abertura pode levar **cerca de 1 minuto**. Depois disso fica rápido.

**Stack:** Java 21 · Spring Boot 3 · Supabase (PostgreSQL) · HTML, CSS e JavaScript puro

## Estrutura
```
src/main/java/br/com/matrizlog/
  MatrizLogApplication.java      -> inicia a aplicação
  caminhao/Caminhao.java         -> entidade (tabela caminhoes) + validações
  caminhao/CaminhaoRepository.java -> acesso ao banco (Spring Data JPA)
  caminhao/CaminhaoController.java -> endpoints REST (CRUD)
  caminhao/ErroHandler.java      -> erros em JSON para o frontend
src/main/resources/static/       -> frontend (index.html, css/style.css, js/app.js)
database/schema.sql              -> script da tabela para o Supabase
```

## API
| Método | Rota | Ação |
|---|---|---|
| GET | /api/caminhoes?busca=termo | lista / pesquisa |
| GET | /api/caminhoes/{id} | detalhe |
| POST | /api/caminhoes | cadastra |
| PUT | /api/caminhoes/{id} | atualiza |
| DELETE | /api/caminhoes/{id} | remove |

## Rodar sem banco (H2 em memória, com dados de exemplo)
```
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```
Abra http://localhost:8080

## Rodar com Supabase
1. No Supabase, rode `database/schema.sql` no **SQL Editor**.
2. Copie `.env.example` para `.env` e preencha com os dados de **Connect > Session pooler**.
3. Rode `mvn spring-boot:run`.

O arquivo `.env` está no `.gitignore`, então a senha não vai para o repositório.

## Deploy no Render
O projeto roda no Render como Web Service Docker, usando o `Dockerfile` da raiz.
Configure as variáveis `SUPABASE_URL`, `SUPABASE_USER` e `SUPABASE_PASSWORD` no serviço.
O Render define a porta pela variável `PORT`.

## Manter o banco ativo
O Supabase grátis pausa o banco após 7 dias sem acesso. O workflow
`.github/workflows/manter-supabase-ativo.yml` chama `/api/caminhoes` todo dia às 08:17
(horário de Brasília), o que mantém o banco ativo. Dá para rodar na mão em
**Actions → Manter Supabase ativo → Run workflow**.

## Testes
```
mvn test
```
