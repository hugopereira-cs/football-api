import { Pool } from 'pg';

// Cria uma instância do Pool do módulo 'pg' para gerenciar o pool de conexões com o PostgreSQL usando a variável de ambiente DATABASE_URL.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export default pool;
