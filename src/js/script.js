const moedas = {
  BRL: "Real (BRL)",
  USD: "Dólar (USD)",
  EUR: "Euro (EUR)",
  GBP: "Libra (GBP)",
  BTC: "Bitcoin (BTC)"
};

let taxas = {};

const selectOrigem = document.getElementById("moedaOrigem");
const selectDestino = document.getElementById("moedaDestino");

function carregarMoedas() {
  for (let codigo in moedas) {
    selectOrigem.add(new Option(moedas[codigo], codigo));
    selectDestino.add(new Option(moedas[codigo], codigo));
  }

  selectOrigem.value = "BRL";
  selectDestino.value = "USD";
}

async function buscarCotacoes() {
  const cotacaoEl = document.getElementById("cotacao");

  try {
    cotacaoEl.innerText = "Atualizando cotações...";

    const resposta = await fetch("https://open.er-api.com/v6/latest/BRL");

    if (!resposta.ok) {
      throw new Error("Erro HTTP: " + resposta.status);
    }

    const dados = await resposta.json();

    if (dados.result !== "success") {
      throw new Error("Erro na API");
    }

    taxas = {
      BRL: 1,
      USD: dados.rates.USD,
      EUR: dados.rates.EUR,
      GBP: dados.rates.GBP,
      BTC: dados.rates.BTC || 0.00000001 // fallback caso não venha
    };

    cotacaoEl.innerText =
      `USD: R$ ${(1 / taxas.USD).toFixed(2)} | ` +
      `EUR: R$ ${(1 / taxas.EUR).toFixed(2)} | ` +
      `GBP: R$ ${(1 / taxas.GBP).toFixed(2)} | ` +
      `BTC: R$ ${(1 / taxas.BTC).toFixed(2)}`;

  } catch (error) {
    console.error("Erro real:", error);
    cotacaoEl.innerText = "Erro ao atualizar cotações.";
  }
}

function converter() {
  const valor = parseFloat(document.getElementById("valor").value);
  const origem = selectOrigem.value;
  const destino = selectDestino.value;
  const resultado = document.getElementById("resultado");

  if (isNaN(valor)) {
    resultado.innerText = "Digite um valor válido.";
    return;
  }

  if (!taxas[origem] || !taxas[destino]) {
    resultado.innerText = "Aguarde atualização das taxas.";
    return;
  }

  // Converter via BRL como base
  let valorEmBRL;

  if (origem === "BRL") {
    valorEmBRL = valor;
  } else {
    valorEmBRL = valor / taxas[origem];
  }

  let convertido;

  if (destino === "BRL") {
    convertido = valorEmBRL;
  } else {
    convertido = valorEmBRL * taxas[destino];
  }

  resultado.innerText = `${convertido.toFixed(6)} ${destino}`;
}

function inverter() {
  const temp = selectOrigem.value;
  selectOrigem.value = selectDestino.value;
  selectDestino.value = temp;
}

function toggleDark() {
  document.body.classList.toggle("dark");
}

carregarMoedas();
buscarCotacoes();
setInterval(buscarCotacoes, 60000);
