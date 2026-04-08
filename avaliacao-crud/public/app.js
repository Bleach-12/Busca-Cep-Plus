const form = document.getElementById("clienteForm");
const mensagem = document.getElementById("mensagem");
const resultado = document.getElementById("resultado");
const cepInput = document.getElementById("cep");
const btnAtualizar = document.getElementById("btnAtualizar");
const btnBuscar = document.getElementById("btnBuscar");
const btnExcluir = document.getElementById("btnExcluir");
const btnLimpar = document.getElementById("btnLimpar");

function mostrarMensagem(texto, tipo = "sucesso") {
  mensagem.textContent = texto;
  mensagem.className = `mensagem ${tipo}`; v
  mensagem.style.display = "block";
}

function limparMensagem() {
  mensagem.style.display = "none";
}

function somenteNumeros(valor) {
  return valor.replace(/\D/g, "");
}

function formatarCEP(valor) {
  valor = somenteNumeros(valor).slice(0, 8);
  return valor.replace(/(\d{5})(\d)/, "$1-$2");
}

function formatarCPF(valor) {
  valor = somenteNumeros(valor).slice(0, 11);
  return valor
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function formatarTelefone(valor) {
  valor = somenteNumeros(valor).slice(0, 11);

  if (valor.length <= 10) {
    return valor.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{4})(\d)/, "$1-$2");
  }

  return valor.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{5})(\d)/, "$1-$2");
}

function obterDadosFormulario() {
  return {
    nome: document.getElementById("nome").value,
    telefone: document.getElementById("telefone").value,
    cpf: document.getElementById("cpf").value,
    email: document.getElementById("email").value,
    cep: document.getElementById("cep").value,
    logradouro: document.getElementById("logradouro").value,
    numero: document.getElementById("numero").value,
    complemento: document.getElementById("complemento").value,
    bairro: document.getElementById("bairro").value,
    municipio: document.getElementById("municipio").value,
    uf: document.getElementById("uf").value,
  };
}

function preencherFormulario(cliente) {
  document.getElementById("clienteId").value = cliente.id || "";
  document.getElementById("nome").value = cliente.nome || "";
  document.getElementById("telefone").value = formatarTelefone(cliente.telefone || "");
  document.getElementById("cpf").value = formatarCPF(cliente.cpf || "");
  document.getElementById("email").value = cliente.email || "";
  document.getElementById("cep").value = formatarCEP(cliente.cep || "");
  document.getElementById("logradouro").value = cliente.logradouro || "";
  document.getElementById("numero").value = cliente.numero || "";
  document.getElementById("complemento").value = cliente.complemento || "";
  document.getElementById("bairro").value = cliente.bairro || "";
  document.getElementById("municipio").value = cliente.municipio || "";
  document.getElementById("uf").value = cliente.uf || "";
}

function limparFormulario() {
  form.reset();
  document.getElementById("clienteId").value = "";
  resultado.textContent = "Nenhum cliente consultado.";
  limparMensagem();
}

async function buscarEnderecoPorCEP() {
  try {
    limparMensagem();
    const cep = somenteNumeros(cepInput.value);

    if (cep.length !== 8) {
      mostrarMensagem("CEP inválido. Digite exatamente 8 números.", "erro");
      return;
    }

    const response = await fetch(`/api/cep/${cep}`);
    const dados = await response.json();

    if (!response.ok) {
      throw new Error(dados.erro || "Erro ao buscar CEP.");
    }

    document.getElementById("logradouro").value = dados.logradouro || "";
    document.getElementById("bairro").value = dados.bairro || "";
    document.getElementById("municipio").value = dados.municipio || "";
    document.getElementById("uf").value = dados.uf || "";
    document.getElementById("complemento").value = dados.complemento || "";

    mostrarMensagem("Endereço preenchido automaticamente.");
  } catch (error) {
    mostrarMensagem(error.message, "erro");
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    limparMensagem();
    const dados = obterDadosFormulario();

    const response = await fetch("/api/clientes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });

    const resposta = await response.json();

    if (!response.ok) {
      throw new Error(resposta.erros?.join(" ") || resposta.erro || "Erro ao cadastrar cliente.");
    }

    preencherFormulario(resposta);
    document.getElementById("consultaId").value = resposta.id;
    resultado.textContent = JSON.stringify(resposta, null, 2);
    mostrarMensagem("Cliente cadastrado com sucesso.");
  } catch (error) {
    mostrarMensagem(error.message, "erro");
  }
});

btnAtualizar.addEventListener("click", async () => {
  try {
    limparMensagem();
    const id = document.getElementById("clienteId").value || document.getElementById("consultaId").value;

    if (!id) {
      mostrarMensagem("Busque um cliente antes de atualizar.", "erro");
      return;
    }

    const dados = obterDadosFormulario();

    const response = await fetch(`/api/clientes/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });

    const resposta = await response.json();

    if (!response.ok) {
      throw new Error(resposta.erros?.join(" ") || resposta.erro || "Erro ao atualizar cliente.");
    }

    preencherFormulario(resposta);
    resultado.textContent = JSON.stringify(resposta, null, 2);
    mostrarMensagem("Cliente atualizado com sucesso.");
  } catch (error) {
    mostrarMensagem(error.message, "erro");
  }
});

btnBuscar.addEventListener("click", async () => {
  try {
    limparMensagem();
    const id = document.getElementById("consultaId").value;

    if (!id) {
      mostrarMensagem("Informe o ID do cliente para buscar.", "erro");
      return;
    }

    const response = await fetch(`/api/clientes/${id}`);
    const resposta = await response.json();

    if (!response.ok) {
      throw new Error(resposta.erro || "Erro ao buscar cliente.");
    }

    preencherFormulario(resposta);
    resultado.textContent = JSON.stringify(resposta, null, 2);
    mostrarMensagem("Cliente encontrado.");
  } catch (error) {
    resultado.textContent = "Nenhum cliente consultado.";
    mostrarMensagem(error.message, "erro");
  }
});

btnExcluir.addEventListener("click", async () => {
  try {
    limparMensagem();
    const id = document.getElementById("consultaId").value || document.getElementById("clienteId").value;

    if (!id) {
      mostrarMensagem("Informe ou busque um cliente antes de excluir.", "erro");
      return;
    }

    const response = await fetch(`/api/clientes/${id}`, { method: "DELETE" });
    const resposta = await response.json();

    if (!response.ok) {
      throw new Error(resposta.erro || "Erro ao excluir cliente.");
    }

    resultado.textContent = JSON.stringify(resposta, null, 2);
    limparFormulario();
    mostrarMensagem("Cliente excluído com sucesso.");
  } catch (error) {
    mostrarMensagem(error.message, "erro");
  }
});

btnLimpar.addEventListener("click", limparFormulario);

cepInput.addEventListener("keydown", async (event) => {
  if (event.key === "Tab") {
    await buscarEnderecoPorCEP();
  }
});

cepInput.addEventListener("blur", buscarEnderecoPorCEP);
document.getElementById("cep").addEventListener("input", (e) => e.target.value = formatarCEP(e.target.value));
document.getElementById("cpf").addEventListener("input", (e) => e.target.value = formatarCPF(e.target.value));
document.getElementById("telefone").addEventListener("input", (e) => e.target.value = formatarTelefone(e.target.value));
