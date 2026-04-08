import readline from "node:readline";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function perguntar(pergunta) {
  return new Promise((resolve) => rl.question(pergunta, resolve));
}

function validarCEP(cep) {
  return /^\d{8}$/.test(cep);
}

async function buscarCEP(cep) {
  const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);

  if (!response.ok) {
    throw new Error("Falha na conexão com a API ViaCEP.");
  }

  const dados = await response.json();

  if (dados.erro) {
    throw new Error("CEP não encontrado.");
  }

  return dados;
}

async function main() {
  try {
    const cep = (await perguntar("Digite o CEP (somente números): ")).trim();

    if (validarCEP(cep)) {
      console.log("CEP válido com 8 dígitos.");
    } else {
      console.log("CEP inválido. Digite exatamente 8 números.");
      rl.close();
      return;
    }

    const endereco = await buscarCEP(cep);

    console.log("\nEndereço encontrado:");
    console.log(`CEP: ${endereco.cep}`);
    console.log(`Logradouro: ${endereco.logradouro}`);
    console.log(`Complemento: ${endereco.complemento || "-"}`);
    console.log(`Bairro: ${endereco.bairro}`);
    console.log(`Município: ${endereco.localidade}`);
    console.log(`UF: ${endereco.uf}`);
  } catch (error) {
    console.error("Erro:", error.message);
  } finally {
    rl.close();
  }
}

main();
