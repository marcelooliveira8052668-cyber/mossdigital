/* Ferramentas rápidas e contato da MOSS-Calculadora. As contas não saem do navegador. */
(() => {
    'use strict';

    const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    const medida = new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 12 });
    const cientifica = new Intl.NumberFormat('pt-BR', {
        notation: 'scientific',
        maximumSignificantDigits: 12
    });

    // Com vírgula, o ponto pode separar milhares. Sem vírgula, o ponto é decimal.
    function lerNumero(entrada) {
        const texto = entrada.trim();
        const comVirgula = /^[+-]?(?:\d+|\d{1,3}(?:\.\d{3})+)?,\d+$/;
        const comPonto = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/;
        if (comVirgula.test(texto)) return Number(texto.replaceAll('.', '').replace(',', '.'));
        if (comPonto.test(texto)) return Number(texto);
        return NaN;
    }

    function formatarMedida(valor) {
        // Evita uma sequência longa de zeros em conversões muito grandes ou pequenas.
        const absoluto = Math.abs(valor);
        return (absoluto >= 1e12 || (absoluto > 0 && absoluto < 1e-6) ? cientifica : medida).format(valor);
    }

    // Cada função retorna o resultado ou uma mensagem que explica como corrigir a entrada.
    function ligarFormulario(formulario, calcular) {
        const saida = formulario.querySelector('output');
        formulario.addEventListener('input', () => {
            saida.value = '—';
            saida.removeAttribute('data-erro');
        });
        formulario.addEventListener('submit', evento => {
            evento.preventDefault();
            const { texto, erro } = calcular(formulario.elements);
            saida.value = erro || texto;
            saida.toggleAttribute('data-erro', Boolean(erro));
        });
        formulario.querySelector('button').disabled = false;
    }

    const erroNumero = { erro: 'Digite os valores como números. Exemplo: 12,50.' };
    const erroLimite = { erro: 'O resultado está fora do intervalo de cálculo.' };

    ligarFormulario(document.getElementById('percentual'), campos => {
        const valor = lerNumero(campos.valor.value);
        const taxa = lerNumero(campos.taxa.value);
        const desconto = campos.operacao.value === 'desconto';
        if (!Number.isFinite(valor) || !Number.isFinite(taxa) || valor < 0 || taxa < 0) {
            return { erro: 'Informe um preço e um percentual iguais ou maiores que zero.' };
        }
        if (desconto && taxa > 100) return { erro: 'O desconto máximo é 100%.' };
        const variacao = valor * (taxa / 100);
        const total = desconto ? valor - variacao : valor + variacao;
        if (!Number.isFinite(total)) return erroLimite;
        return { texto: `Total: ${moeda.format(total)} · ${desconto ? 'Economia' : 'Aumento'}: ${moeda.format(variacao)}` };
    });

    ligarFormulario(document.getElementById('proporcao'), campos => {
        const inicial = lerNumero(campos.quantidade.value);
        const valor = lerNumero(campos.valor.value);
        const nova = lerNumero(campos.nova.value);
        if (![inicial, valor, nova].every(Number.isFinite)) return erroNumero;
        if (inicial === 0) return { erro: 'A quantidade inicial precisa ser diferente de zero.' };
        const resultado = (nova / inicial) * valor;
        return Number.isFinite(resultado) ? { texto: `Resultado: ${formatarMedida(resultado)}` } : erroLimite;
    });

    // Cada item guarda o símbolo e o fator para a unidade-base. Temperaturas usam °C como base.
    const unidades = {
        comprimento: [['km', 1000], ['m', 1], ['cm', .01], ['mm', .001], ['mi', 1609.344], ['ft', .3048], ['in', .0254]],
        massa: [['kg', 1], ['g', .001], ['mg', .000001], ['lb', .45359237]],
        volume: [['L', 1], ['mL', .001], ['m³', 1000]],
        temperatura: [['°C', 1, 0], ['°F', 5 / 9, 32], ['K', 1, 273.15]]
    };
    const conversao = document.getElementById('conversao');
    const camposConversao = conversao.elements;

    function atualizarUnidades() {
        const lista = unidades[camposConversao.grandeza.value];
        for (const seletor of [camposConversao.origem, camposConversao.destino]) {
            seletor.replaceChildren(...lista.map(([simbolo], indice) => new Option(simbolo, indice)));
        }
        camposConversao.destino.selectedIndex = 1;
    }

    camposConversao.grandeza.addEventListener('change', atualizarUnidades);
    atualizarUnidades();
    ligarFormulario(conversao, campos => {
        const valor = lerNumero(campos.valor.value);
        if (!Number.isFinite(valor)) return erroNumero;

        const lista = unidades[campos.grandeza.value];
        const [, fatorOrigem, ajusteOrigem = 0] = lista[campos.origem.value];
        const [simbolo, fatorDestino, ajusteDestino = 0] = lista[campos.destino.value];
        const resultado = campos.origem.value === campos.destino.value
            ? valor
            : ((valor - ajusteOrigem) * fatorOrigem) / fatorDestino + ajusteDestino;
        return Number.isFinite(resultado) ? { texto: `${formatarMedida(resultado)} ${simbolo}` } : erroLimite;
    });

    // O contato é opcional e não carrega a expressão, o resultado nem o histórico.
    const config = window.MOSS_CLIENTE_CONFIG;
    const contato = document.getElementById('contato-whatsapp');
    document.querySelector('[data-marca]').textContent = config.nomeNegocio;
    const configurado = Boolean(config.whatsapp?.trim());
    const numero = (configurado ? config.whatsapp : config.whatsappDemonstracao).replace(/\D/g, '');
    if (/^[1-9]\d{11,14}$/.test(numero)) {
        const mensagem = configurado ? config.mensagemPadraoCliente : config.mensagemPadraoDemo;
        contato.href = `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
        contato.textContent = configurado ? config.textoBotaoCliente : config.textoBotaoDemo;
        contato.hidden = false;
    }
})();
