# CrudCXC · Accounts Receivable System

[![API tests](https://github.com/ElpidioG/CrudCXC/actions/workflows/api-tests.yml/badge.svg)](https://github.com/ElpidioG/CrudCXC/actions/workflows/api-tests.yml)

A full-stack accounts-receivable system (CXC stands for *cuentas por cobrar*). It tracks customers with credit limits, document types tied to ledger accounts, invoices and payments that move each customer's balance, and accounting entries. It supports two user roles and exports reports to PDF and Excel. The interface is in Spanish.

![Transactions list with filters and PDF/Excel export](docs/transactions.png)

**Stack:** React 18 · React Router 6 · axios · jsPDF · SheetJS · Node.js · Express · MySQL (mysql2) · bcrypt · JWT · Jest · Supertest · GitHub Actions

## Features

- **REST API with 30 endpoints** for customers, document types, transactions, balances and accounting entries, with parameterized SQL queries throughout
- **Balance rules:** posting a sales invoice adds to the customer's balance, a payment receipt subtracts from it, and any other document type is rejected
- **Auth and roles:** passwords hashed with bcrypt, login returns a JWT carrying the user's role; admins manage everything, users see their own work
- **Reports:** transactions export to PDF (jsPDF + autotable) and Excel (SheetJS), generated in the browser
- **MySQL schema:** six tables with foreign keys and cascading deletes for balances and entries
- **Tests:** 30 Jest + Supertest tests cover customers, balances, document types, entries, the invoice/receipt balance rule, and registration/login. They use a fake database connection, so they don't need MySQL, and GitHub Actions runs them on every push and pull request.

## Architecture

```
React SPA (forms, lists, PDF/Excel export)
      │  REST + JWT (axios)
      ▼
Express API (30 endpoints, bcrypt, JWT)
      │  mysql2
      ▼
MySQL (6 tables, foreign keys)
```

## Run locally

Requires Node.js and MySQL.

1. Create the database with `server/CRUDCXC SQL.sql`.
2. Copy `server/.env.example` to `server/.env` and fill in your MySQL password and a `JWT_SECRET`.
3. Start the API:
   ```bash
   cd server
   npm install
   node server.js
   ```
4. In a second terminal, start the client:
   ```bash
   cd client
   npm install
   npm start
   ```

## Run the tests

```bash
cd server
npm install
npm test
```

## Project structure

```
client/src/Components/
  Formularios/   one form per entity, plus login and registration
  Listas/        one list per entity
  Contexts/      AuthContext (decoded JWT, role)
  Layout/        navbar, header, footer, landing page
server/
  server.js      Express API
  __tests__/     Jest + Supertest tests and fake DB
  CRUDCXC SQL.sql
```

## Author

**Elpidio Marquez** · [Portfolio](https://elpidiomarquez.com/) · [LinkedIn](https://www.linkedin.com/in/elpidio-guillermo-marquez-166bb3241/) · [GitHub](https://github.com/ElpidioG)
