import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

export async function connect() {
  if (global.connection) {
    return global.connection.connect();
  }

  const pool = new Pool({
    connectionString: process.env.CONNECTION_STRING,
  });

  const client = await pool.connect();
  console.log("Criou o pool de conexão");
  const res = await client.query("SELECT now()");
  console.log(res.rows[0]);
  client.release();

  global.connection = pool;
  return pool.connect();
}
