-- CREATE DATABASE "Avaliacao";

-- CREATE TABLE IF NOT EXISTS cliente (
--     id SERIAL PRIMARY KEY,
--     nome VARCHAR(150) NOT NULL,
--     telefone VARCHAR(20) NOT NULL,
--     cpf VARCHAR(14) NOT NULL UNIQUE,
--     email VARCHAR(150) NOT NULL UNIQUE,
--     cep VARCHAR(8) NOT NULL,
--     logradouro VARCHAR(150) NOT NULL,
--     numero VARCHAR(20) NOT NULL,
--     complemento VARCHAR(150),
--     bairro VARCHAR(100) NOT NULL,
--     municipio VARCHAR(100) NOT NULL,
--     uf CHAR(2) NOT NULL,
--     created_at TIMESTAMP DEFAULT NOW(),
--     updated_at TIMESTAMP DEFAULT NOW()
-- );

-- CREATE OR REPLACE FUNCTION atualizar_updated_at()
-- RETURNS TRIGGER AS $$
-- BEGIN
--     NEW.updated_at = NOW();
--     RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql;

-- DROP TRIGGER IF EXISTS trg_cliente_updated_at ON cliente;

-- CREATE TRIGGER trg_cliente_updated_at
-- BEFORE UPDATE ON cliente
-- FOR EACH ROW
-- EXECUTE FUNCTION atualizar_updated_at();

-- INSERT INTO cliente (
--     nome, telefone, cpf, email, cep, logradouro, numero, complemento, bairro, municipio, uf
-- ) VALUES (
--     'João da Silva', '48999990000', '12345678901', 'joao@email.com', '01001000',
--     'Praça da Sé', '100', 'Sala 1', 'Sé', 'São Paulo', 'SP'
-- );

-- SELECT * FROM cliente WHERE id = 1;

-- UPDATE cliente
-- SET nome = 'João da Silva Atualizado', telefone = '48988887777'
-- WHERE id = 1;

-- DELETE FROM cliente WHERE id = 1;
