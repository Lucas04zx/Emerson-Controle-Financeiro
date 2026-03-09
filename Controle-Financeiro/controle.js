const form = document.getElementById('form');
const descImput = document.querySelector('#descricao');
const valorImput = document.querySelector('#montante');
const tipoInput = document.querySelector('#tipo');

const balancoH1 = document.querySelector('#balanco');
const receitaP = document.querySelector('#din-positivo');
const despesaP = document.querySelector('#din-negativo');
const transacoesUl = document.querySelector('#transacoes');

const chave_transacoes_ls = 'transacoes';

let transacoesSalvas = null;

try {
    transacoesSalvas = JSON.parse(localStorage.getItem(chave_transacoes_ls));
} catch (error) {
    transacoesSalvas = [];
}

if (transacoesSalvas == null) {
    transacoesSalvas = [];
}

let proximoId = 0;

if(transacoesSalvas.length > 0){
    proximoId = Math.max(...transacoesSalvas.map(t => t.id)) + 1;
}

form.addEventListener("submit", (event) => {

    event.preventDefault();

    const descTransacao = descImput.value.trim();
    const valorTransacao = valorImput.value.trim();
    const tipo = tipoInput.value;

    if (descTransacao === ""){
        alert("A descrição da transação não pode ser vazia.");
        return;
    }

    if (valorTransacao === ""){
        alert("O valor da transação não pode ser vazio.");
        return;
    }

    let valorFinal = parseFloat(valorTransacao);

    if(tipo === "despesa"){
        valorFinal = -valorFinal;
    }

    const transacao = {
        id: proximoId++,
        descricao: descTransacao,
        valor: valorFinal
    };

    somaAoSaldo(transacao);
    somaReceitaDespesa(transacao);
    addTransacaoAoDOM(transacao);

    descImput.value = "";
    valorImput.value = "";

    transacoesSalvas.push(transacao);

    localStorage.setItem(
        chave_transacoes_ls,
        JSON.stringify(transacoesSalvas)
    );

});


function somaAoSaldo(transacao){

    const valorTransacao = transacao.valor;

    let total = balancoH1.innerHTML.replace("R$", "");
    total = parseFloat(total);

    total += valorTransacao;

    balancoH1.innerHTML = `R$${total}`;

}


function somaReceitaDespesa(transacao){

    const elementoAlterado = transacao.valor > 0 ? receitaP : despesaP;
    const substituir = transacao.valor > 0 ? "+ R$" : "- R$";

    let valor = elementoAlterado.innerHTML.replace(substituir, "");
    valor = parseFloat(valor);

    valor += Math.abs(transacao.valor);

    elementoAlterado.innerHTML = `${substituir}${valor}`;

}


function subtraiReceitaDespesa(transacao){

    const elementoAlterado = transacao.valor > 0 ? receitaP : despesaP;
    const substituir = transacao.valor > 0 ? "+ R$" : "- R$";

    let valor = elementoAlterado.innerHTML.replace(substituir, "");
    valor = parseFloat(valor);

    valor -= Math.abs(transacao.valor);

    elementoAlterado.innerHTML = `${substituir}${valor}`;

}


function addTransacaoAoDOM(transacao) {

    const sinal = transacao.valor < 0 ? "-" : "";
    const classeCSS = transacao.valor < 0 ? "negativo" : "positivo";

    let valorTransacao = Math.abs(transacao.valor);

    const li = document.createElement('li');

    li.classList.add(classeCSS);

    li.setAttribute("data-id", transacao.id);

    li.innerHTML = `${transacao.descricao} 
                    <span>${sinal}R$${valorTransacao}</span>
                    <button class="delete-btn"
                    onclick="deletaTransacao(${transacao.id})">X</button>`;

    transacoesUl.append(li);

}


function carregarDados(){

    for(let i = 0; i < transacoesSalvas.length; i++){

        somaAoSaldo(transacoesSalvas[i]);
        somaReceitaDespesa(transacoesSalvas[i]);
        addTransacaoAoDOM(transacoesSalvas[i]);

    }

}


function deletaTransacao(idTransacao){

    const transacaoIndex = transacoesSalvas.findIndex(
        transacao => transacao.id == idTransacao
    );

    const transacao = transacoesSalvas[transacaoIndex];

    transacoesSalvas.splice(transacaoIndex,1);

    localStorage.setItem(
        chave_transacoes_ls,
        JSON.stringify(transacoesSalvas)
    );

    const li = document.querySelector(`li[data-id="${idTransacao}"]`);

    if(li){
        li.remove();
    }

    let total = balancoH1.innerHTML.replace("R$","");
    total = parseFloat(total);

    total -= transacao.valor;

    balancoH1.innerHTML = `R$${total}`;

    subtraiReceitaDespesa(transacao);

}


carregarDados();