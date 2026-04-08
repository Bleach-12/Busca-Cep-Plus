import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connect } from "./db.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function validarCEP(cep) {
  return /^\d{8}$/.test(cep);
}

function validarCPF(cpf) {
  return /^\d{11}$/.test(cpf);
}

function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validarTelefone(telefone) {
  return /^\d{10,11}$/.test(telefone);
}

async function buscarCEPNoViaCEP(cep) {
  const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);

  if (!response.ok) {
    throw new Error("Erro ao consultar a API ViaCEP.");
  }

  const dados = await response.json();

  if (dados.erro) {
    throw new Error("CEP não encontrado.");
  }

  return dados;
}

function validarCliente(cliente) {
  const erros = [];

  if (!cliente.nome?.trim()) erros.push("Nome é obrigatório.");
  if (!validarTelefone(cliente.telefone || "")) erros.push("Telefone deve conter 10 ou 11 números.");
  if (!validarCPF(cliente.cpf || "")) erros.push("CPF deve conter 11 números.");
  if (!validarEmail(cliente.email || "")) erros.push("Email inválido.");
  if (!validarCEP(cliente.cep || "")) erros.push("CEP deve conter 8 números.");
  if (!cliente.logradouro?.trim()) erros.push("Logradouro é obrigatório.");
  if (!cliente.numero?.trim()) erros.push("Número é obrigatório.");
  if (!cliente.bairro?.trim()) erros.push("Bairro é obrigatório.");
  if (!cliente.municipio?.trim()) erros.push("Município é obrigatório.");
  if (!cliente.uf?.trim() || cliente.uf.trim().length !== 2) erros.push("UF deve conter 2 letras.");

  return erros;
}

app.get("/api/cep/:cep", async (req, res) => {
  try {
    const { cep } = req.params;

    if (!validarCEP(cep)) {
      return res.status(400).json({ erro: "CEP inválido. Informe exatamente 8 números." });
    }

    const endereco = await buscarCEPNoViaCEP(cep);

    return res.json({
      cep: endereco.cep.replace(/\D/g, ""),
      logradouro: endereco.logradouro,
      complemento: endereco.complemento,
      bairro: endereco.bairro,
      municipio: endereco.localidade,
      uf: endereco.uf,
    });
  } catch (error) {
    return res.status(400).json({ erro: error.message });
  }
});

app.post("/api/clientes", async (req, res) => {
  let client;

  try {
    const dados = {
      nome: req.body.nome?.trim(),
      telefone: (req.body.telefone || "").replace(/\D/g, ""),
      cpf: (req.body.cpf || "").replace(/\D/g, ""),
      email: req.body.email?.trim(),
      cep: (req.body.cep || "").replace(/\D/g, ""),
      logradouro: req.body.logradouro?.trim(),
      numero: req.body.numero?.trim(),
      complemento: req.body.complemento?.trim() || null,
      bairro: req.body.bairro?.trim(),
      municipio: req.body.municipio?.trim(),
      uf: req.body.uf?.trim().toUpperCase(),
    };

    const erros = validarCliente(dados);
    if (erros.length > 0) {
      return res.status(400).json({ erros });
    }

    client = await connect();
    const sql = `
      INSERT INTO cliente
      (nome, telefone, cpf, email, cep, logradouro, numero, complemento, bairro, municipio, uf)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      RETURNING *
    `;

    const values = [
      dados.nome,
      dados.telefone,
      dados.cpf,
      dados.email,
      dados.cep,
      dados.logradouro,
      dados.numero,
      dados.complemento,
      dados.bairro,
      dados.municipio,
      dados.uf,
    ];

    const result = await client.query(sql, values);
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ erro: "CPF ou email já cadastrado." });
    }
    return res.status(500).json({ erro: error.message });
  } finally {
    client?.release();
  }
});

app.get("/api/clientes/:id", async (req, res) => {
  let client;

  try {
    client = await connect();
    const result = await client.query("SELECT * FROM cliente WHERE id = $1", [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: "Cliente não encontrado." });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ erro: error.message });
  } finally {
    client?.release();
  }
});

app.put("/api/clientes/:id", async (req, res) => {
  let client;

  try {
    const dados = {
      nome: req.body.nome?.trim(),
      telefone: (req.body.telefone || "").replace(/\D/g, ""),
      cpf: (req.body.cpf || "").replace(/\D/g, ""),
      email: req.body.email?.trim(),
      cep: (req.body.cep || "").replace(/\D/g, ""),
      logradouro: req.body.logradouro?.trim(),
      numero: req.body.numero?.trim(),
      complemento: req.body.complemento?.trim() || null,
      bairro: req.body.bairro?.trim(),
      municipio: req.body.municipio?.trim(),
      uf: req.body.uf?.trim().toUpperCase(),
    };

    const erros = validarCliente(dados);
    if (erros.length > 0) {
      return res.status(400).json({ erros });
    }

    client = await connect();
    const sql = `
      UPDATE cliente
      SET nome = $1,
          telefone = $2,
          cpf = $3,
          email = $4,
          cep = $5,
          logradouro = $6,
          numero = $7,
          complemento = $8,
          bairro = $9,
          municipio = $10,
          uf = $11
      WHERE id = $12
      RETURNING *
    `;

    const values = [
      dados.nome,
      dados.telefone,
      dados.cpf,
      dados.email,
      dados.cep,
      dados.logradouro,
      dados.numero,
      dados.complemento,
      dados.bairro,
      dados.municipio,
      dados.uf,
      req.params.id,
    ];

    const result = await client.query(sql, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: "Cliente não encontrado." });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ erro: "CPF ou email já cadastrado em outro cliente." });
    }
    return res.status(500).json({ erro: error.message });
  } finally {
    client?.release();
  }
});

app.delete("/api/clientes/:id", async (req, res) => {
  let client;

  try {
    client = await connect();
    const result = await client.query("DELETE FROM cliente WHERE id = $1 RETURNING *", [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: "Cliente não encontrado." });
    }

    return res.json({ mensagem: "Cliente excluído com sucesso.", cliente: result.rows[0] });
  } catch (error) {
    return res.status(500).json({ erro: error.message });
  } finally {
    client?.release();
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
