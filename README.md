# Matriz Log — Painel de frota (demonstração)

CRUD de caminhões: cadastrar, consultar (por placa, marca, modelo, motorista ou empresa), editar e remover.
Empresa e dados fictícios.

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
1. No Supabase, abra **SQL Editor** e rode `database/schema.sql`.
2. Em **Connect > Session pooler**, copie host, usuário e senha.
3. Defina as variáveis de ambiente e rode:
```
export SUPABASE_URL="jdbc:postgresql://aws-0-sa-east-1.pooler.supabase.com:5432/postgres?sslmode=require"
export SUPABASE_USER="postgres.SEU_PROJETO"
export SUPABASE_PASSWORD="sua_senha"
mvn spring-boot:run
```
(No Windows PowerShell: `$env:SUPABASE_URL="..."`)

## Testes
```
mvn test
```
