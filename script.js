// ============================================
// TMS Lite PRO - Sistema Avançado de Tracking
// Versão 2.0 - Corrigida e Otimizada
// Mais de 500 fretes simulados com IA
// ============================================

(function() {
    'use strict';

    // ============================================
    // CONFIGURAÇÕES GLOBAIS
    // ============================================
    const CONFIG = {
        totalFretes: 543,
        itemsPorPagina: 12,
        animationDuration: 30,
        iaUpdateInterval: 3000,
        debug: false,
        
        transportadoras: [
            { id: 1, nome: 'Rápida Logística', cor: '#f97316', sigla: 'RAP', fundada: 2010, nota: 4.8 },
            { id: 2, nome: 'Brasil Express', cor: '#3b82f6', sigla: 'BRX', fundada: 2008, nota: 4.6 },
            { id: 3, nome: 'Sul Transportes', cor: '#10b981', sigla: 'SUL', fundada: 2012, nota: 4.7 },
            { id: 4, nome: 'Norte Cargo', cor: '#8b5cf6', sigla: 'NOR', fundada: 2015, nota: 4.5 },
            { id: 5, nome: 'Centro-Oeste Log', cor: '#ec4899', sigla: 'COL', fundada: 2013, nota: 4.4 },
            { id: 6, nome: 'Nordeste Express', cor: '#f59e0b', sigla: 'NEX', fundada: 2011, nota: 4.7 },
            { id: 7, nome: 'Sudeste Cargo', cor: '#ef4444', sigla: 'SEC', fundada: 2014, nota: 4.3 },
            { id: 8, nome: 'TransBrasil', cor: '#6366f1', sigla: 'TBR', fundada: 2009, nota: 4.8 }
        ],
        
        cidades: [
            { nome: 'São Paulo', uf: 'SP', regiao: 'sudeste', lat: -23.55, lng: -46.63, populacao: 12300000 },
            { nome: 'Rio de Janeiro', uf: 'RJ', regiao: 'sudeste', lat: -22.90, lng: -43.17, populacao: 6748000 },
            { nome: 'Belo Horizonte', uf: 'MG', regiao: 'sudeste', lat: -19.91, lng: -43.93, populacao: 2523000 },
            { nome: 'Curitiba', uf: 'PR', regiao: 'sul', lat: -25.42, lng: -49.27, populacao: 1949000 },
            { nome: 'Porto Alegre', uf: 'RS', regiao: 'sul', lat: -30.03, lng: -51.23, populacao: 1488000 },
            { nome: 'Florianópolis', uf: 'SC', regiao: 'sul', lat: -27.59, lng: -48.54, populacao: 508000 },
            { nome: 'Salvador', uf: 'BA', regiao: 'nordeste', lat: -12.97, lng: -38.50, populacao: 2869000 },
            { nome: 'Recife', uf: 'PE', regiao: 'nordeste', lat: -8.04, lng: -34.87, populacao: 1655000 },
            { nome: 'Fortaleza', uf: 'CE', regiao: 'nordeste', lat: -3.73, lng: -38.52, populacao: 2686000 },
            { nome: 'Manaus', uf: 'AM', regiao: 'norte', lat: -3.10, lng: -60.01, populacao: 2219000 },
            { nome: 'Belém', uf: 'PA', regiao: 'norte', lat: -1.45, lng: -48.48, populacao: 1499000 },
            { nome: 'Goiânia', uf: 'GO', regiao: 'centro-oeste', lat: -16.67, lng: -49.25, populacao: 1536000 },
            { nome: 'Campo Grande', uf: 'MS', regiao: 'centro-oeste', lat: -20.44, lng: -54.64, populacao: 906000 },
            { nome: 'Brasília', uf: 'DF', regiao: 'centro-oeste', lat: -15.79, lng: -47.88, populacao: 3055000 }
        ],
        
        statusList: ['entregue', 'rota', 'atrasado', 'processando'],
        
        clientes: [
            'Indústrias ABC', 'Comercial XYZ', 'Distribuidora Rápido', 'Supermercados Nacional',
            'Auto Peças Silva', 'Móveis Planejados', 'Eletro Lojas', 'Farmácia Popular',
            'Construtora Planalto', 'Agropecuária Brasil', 'Têxtil Sul', 'Calçados Conforto',
            'Bebidas Premium', 'Alimentos Saudáveis', 'Papelaria Escolar', 'Livraria Cultura',
            'Pet Shop Amigo', 'Hospital São Paulo', 'Escola Futuro', 'Academia Saúde',
            'Metalúrgica Brasil', 'Química Superior', 'Papelão Industrial', 'Vidraçaria Cristal'
        ]
    };

    // ============================================
    // ESTADOS GLOBAIS
    // ============================================
    const State = {
        fretesData: [],
        fretesFiltrados: [],
        paginaAtual: 1,
        statusChart: null,
        iaChart: null,
        custoMensalChart: null,
        volumeEstadoChart: null,
        tendenciaCustoChart: null,
        intervaloIA: null,
        intervalosRanking: null,
        animationIntervals: [],
        modoApresentacaoAtivo: false,
        indiceApresentacao: 0,
        elementosApresentacao: []
    };

    // ============================================
    // CACHE DE ELEMENTOS DOM
    // ============================================
    const DOM = {
        fretesGrid: null,
        totalFretesDisplay: null,
        totalFretesCount: null,
        paginaAtual: null,
        codigoRastreio: null,
        globalSearch: null,
        filtroTransportadora: null,
        filtroStatus: null,
        filtroRegiao: null,
        freteModal: null,
        modalCodigo: null,
        modalContent: null,
        heatmapContainer: null,
        iaChart: null,
        statusChart: null,
        custoMensalChart: null,
        volumeEstadoChart: null,
        tendenciaCustoChart: null,
        previsaoHoje: null,
        tendencia: null,
        confidenceBar: null,
        confidenceValue: null,
        rankingViagens: null,
        rankingPeso: null,
        rankingFaturamento: null,
        resultadoCenario: null,
        // Elementos do simulador
        volumeCTE: null,
        ticketMedio: null,
        atrasoAtual: null,
        volumeValue: null,
        ticketValue: null,
        atrasoValue: null,
        economiaAnual: null,
        iconeTema: null
    };

    // ============================================
    // UTILITÁRIOS
    // ============================================
    const Utils = {
        log: function(message, data = null) {
            if (CONFIG.debug) {
                console.log(`[TMS] ${message}`, data || '');
            }
        },
        
        error: function(message, error = null) {
            console.error(`[TMS ERRO] ${message}`, error || '');
        },
        
        formatarMoeda: function(valor) {
            if (typeof valor !== 'number') return 'R$ 0,00';
            return valor.toLocaleString('pt-BR', { 
                minimumFractionDigits: 2, 
                maximumFractionDigits: 2 
            });
        },
        
        formatarData: function(data) {
            try {
                return new Date(data).toLocaleDateString('pt-BR');
            } catch {
                return data;
            }
        },
        
        formatarPeso: function(pesoKg) {
            const toneladas = pesoKg / 1000;
            return `${toneladas.toFixed(1)} ton`;
        },
        
        gerarIdUnico: function() {
            return Date.now().toString(36) + Math.random().toString(36).substr(2);
        },
        
        debounce: function(func, wait) {
            let timeout;
            return function executedFunction(...args) {
                const later = () => {
                    clearTimeout(timeout);
                    func(...args);
                };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        },
        
        throttle: function(func, limit) {
            let inThrottle;
            return function(...args) {
                if (!inThrottle) {
                    func.apply(this, args);
                    inThrottle = true;
                    setTimeout(() => inThrottle = false, limit);
                }
            };
        },
        
        mostrarNotificacao: function(mensagem, tipo = 'info') {
            console.log(`[${tipo}] ${mensagem}`);
            alert(mensagem);
        }
    };

    // ============================================
    // GERADOR DE DADOS
    // ============================================
    const DataGenerator = {
        gerarFretes: function() {
            const fretes = [];
            
            for (let i = 1; i <= CONFIG.totalFretes; i++) {
                try {
                    const frete = this.gerarFrete(i);
                    fretes.push(frete);
                } catch (error) {
                    Utils.error(`Erro ao gerar frete ${i}`, error);
                }
            }
            
            Utils.log(`${fretes.length} fretes gerados com sucesso`);
            return fretes;
        },
        
        gerarFrete: function(index) {
            const transportadora = this.getRandomItem(CONFIG.transportadoras);
            const origem = this.getRandomItem(CONFIG.cidades);
            const destino = this.getRandomDiferente(CONFIG.cidades, origem);
            const status = this.getRandomItem(CONFIG.statusList);
            const diasAtraso = status === 'atrasado' ? Math.floor(Math.random() * 5) + 1 : 0;
            
            const peso = Math.floor(Math.random() * 19500) + 500;
            const valorPorKg = Number((Math.random() * 4.5 + 0.5).toFixed(2));
            const valor = Number((peso * valorPorKg).toFixed(2));
            
            const dataColeta = this.gerarDataAleatoria(30);
            const dataEntrega = new Date(dataColeta);
            dataEntrega.setDate(dataEntrega.getDate() + Math.floor(Math.random() * 5) + 1);
            
            return {
                id: index,
                codigo: this.gerarCodigo(index),
                transportadora: transportadora.nome,
                transportadoraId: transportadora.id,
                transportadoraSigla: transportadora.sigla,
                origem: `${origem.nome}, ${origem.uf}`,
                origemRegiao: origem.regiao,
                origemCidade: origem.nome,
                destino: `${destino.nome}, ${destino.uf}`,
                destinoRegiao: destino.regiao,
                destinoCidade: destino.nome,
                status: status,
                dataColeta: this.formatarDataISO(dataColeta),
                dataEntrega: this.formatarDataISO(dataEntrega),
                previsao: this.formatarDataISO(dataEntrega),
                cliente: this.getRandomItem(CONFIG.clientes),
                peso: peso,
                valor: valor,
                distancia: Math.floor(Math.random() * 2900) + 100,
                motorista: `Motorista ${Math.floor(Math.random() * 100) + 1}`,
                placa: this.gerarPlaca(),
                observacao: diasAtraso > 0 ? `Atrasado ${diasAtraso} dias` : '',
                prioridade: this.calcularPrioridade(valor, peso, status),
                createdAt: new Date().toISOString()
            };
        },
        
        gerarCodigo: function(index) {
            return `BR${index.toString().padStart(5, '0')}`;
        },
        
        gerarPlaca: function() {
            const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            const numeros = '0123456789';
            return `${letras[Math.floor(Math.random() * 26)]}${letras[Math.floor(Math.random() * 26)]}${letras[Math.floor(Math.random() * 26)]}-${numeros[Math.floor(Math.random() * 10)]}${numeros[Math.floor(Math.random() * 10)]}${numeros[Math.floor(Math.random() * 10)]}${numeros[Math.floor(Math.random() * 10)]}`;
        },
        
        gerarDataAleatoria: function(diasMax) {
            const data = new Date();
            data.setDate(data.getDate() - Math.floor(Math.random() * diasMax));
            return data;
        },
        
        formatarDataISO: function(data) {
            return data.toISOString().split('T')[0];
        },
        
        getRandomItem: function(array) {
            return array[Math.floor(Math.random() * array.length)];
        },
        
        getRandomDiferente: function(array, item) {
            let diferente;
            do {
                diferente = this.getRandomItem(array);
            } while (diferente.nome === item.nome);
            return diferente;
        },
        
        calcularPrioridade: function(valor, peso, status) {
            if (status === 'atrasado') return 'alta';
            if (valor > 10000) return 'alta';
            if (peso > 15000) return 'media';
            return 'normal';
        }
    };

    // ============================================
    // RANKINGS - TOP 5 TRANSPORTADORAS
    // ============================================
    const Rankings = {
        atualizar: function() {
            const stats = this.calcularStats();
            
            const rankingViagens = this.criarRanking(stats, 'viagens');
            const rankingPeso = this.criarRanking(stats, 'peso');
            const rankingFaturamento = this.criarRanking(stats, 'faturamento');
            
            this.renderizarComAnimacao('rankingViagens', rankingViagens, 'viagens');
            this.renderizarComAnimacao('rankingPeso', rankingPeso, 'toneladas');
            this.renderizarComAnimacao('rankingFaturamento', rankingFaturamento, 'faturamento');
            
            Utils.log('Rankings atualizados');
        },
        
        calcularStats: function() {
            const stats = {};
            
            CONFIG.transportadoras.forEach(t => {
                stats[t.nome] = {
                    viagens: 0,
                    peso: 0,
                    faturamento: 0,
                    entregasNoPrazo: 0,
                    atrasos: 0,
                    ticketMedio: 0,
                    distanciaTotal: 0,
                    cidadesAtendidas: new Set()
                };
            });
            
            State.fretesData.forEach(f => {
                if (stats[f.transportadora]) {
                    stats[f.transportadora].viagens++;
                    stats[f.transportadora].peso += f.peso / 1000;
                    stats[f.transportadora].faturamento += f.valor;
                    stats[f.transportadora].distanciaTotal += f.distancia || 0;
                    
                    if (f.status === 'entregue') {
                        stats[f.transportadora].entregasNoPrazo++;
                    } else if (f.status === 'atrasado') {
                        stats[f.transportadora].atrasos++;
                    }
                    
                    if (f.destinoCidade) {
                        stats[f.transportadora].cidadesAtendidas.add(f.destinoCidade);
                    }
                }
            });
            
            Object.keys(stats).forEach(key => {
                if (stats[key].viagens > 0) {
                    stats[key].ticketMedio = stats[key].faturamento / stats[key].viagens;
                }
            });
            
            return stats;
        },
        
        criarRanking: function(stats, chave) {
            return Object.entries(stats)
                .map(([nome, dados]) => ({ 
                    nome, 
                    valor: dados[chave],
                    entregasNoPrazo: dados.entregasNoPrazo,
                    atrasos: dados.atrasos,
                    ticketMedio: dados.ticketMedio,
                    distanciaTotal: dados.distanciaTotal,
                    viagens: dados.viagens
                }))
                .sort((a, b) => b.valor - a.valor)
                .slice(0, 5);
        },
        
        renderizarComAnimacao: function(elementId, ranking, tipo) {
            const container = document.getElementById(elementId);
            if (!container) return;
            
            container.innerHTML = `<div class="ranking-loading"><div class="spinner"></div><p class="text-gray-400 mt-2">Atualizando...</p></div>`;
            
            setTimeout(() => {
                container.innerHTML = ranking.map((item, index) => {
                    const posicaoClass = index === 0 ? 'gold' : index === 1 ? 'silver' : index === 2 ? 'bronze' : 'default';
                    
                    let valorFormatado = '';
                    let detalheExtra = '';
                    
                    if (tipo === 'viagens') {
                        valorFormatado = `${item.valor} viagens`;
                        detalheExtra = `${((item.entregasNoPrazo / item.valor) * 100).toFixed(1)}% no prazo`;
                    } else if (tipo === 'toneladas') {
                        valorFormatado = `${item.valor.toFixed(1)} ton`;
                        detalheExtra = `${Math.round(item.distanciaTotal || 0)} km rodados`;
                    } else if (tipo === 'faturamento') {
                        valorFormatado = `R$ ${Utils.formatarMoeda(item.valor)}`;
                        detalheExtra = `Ticket médio: R$ ${Utils.formatarMoeda(item.ticketMedio || 0)}`;
                    }
                    
                    const medalha = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '';
                    
                    return `
                        <div class="ranking-item" onclick="Rankings.destacarTransportadora('${item.nome}')" title="${detalheExtra}">
                            <div class="ranking-position ${posicaoClass}">${index + 1}</div>
                            <div class="ranking-info">
                                <div class="ranking-nome">${item.nome}</div>
                                <div class="ranking-valor">${valorFormatado}</div>
                            </div>
                            <div class="ranking-medal">${medalha}</div>
                            <div class="ranking-progress" style="width: ${100 - (index * 15)}%"></div>
                        </div>
                    `;
                }).join('');
            }, 300);
        },
        
        destacarTransportadora: function(nomeTransportadora) {
            const circles = document.querySelectorAll('#heatmapContainer circle');
            
            circles.forEach(circle => {
                const title = circle.querySelector('title');
                if (title && title.textContent.includes(nomeTransportadora)) {
                    circle.style.stroke = 'white';
                    circle.style.strokeWidth = '3';
                    circle.style.filter = 'drop-shadow(0 0 20px #f97316)';
                    circle.style.r = parseFloat(circle.getAttribute('r')) * 1.5;
                } else {
                    circle.style.stroke = 'none';
                    circle.style.strokeWidth = '0';
                    circle.style.filter = 'none';
                    circle.style.r = circle.getAttribute('data-original-r') || circle.getAttribute('r');
                }
            });
            
            Utils.log(`Destacando transportadora: ${nomeTransportadora}`);
        },
        
        iniciarAtualizacaoAutomatica: function() {
            State.intervalosRanking = setInterval(() => {
                State.fretesData.forEach(f => {
                    if (Math.random() > 0.7 && f.status === 'rota' && Math.random() > 0.5) {
                        f.status = 'entregue';
                    }
                });
                
                this.atualizar();
                Utils.log('Rankings atualizados automaticamente');
            }, 30000);
        }
    };

    // ============================================
    // GRÁFICOS ADICIONAIS
    // ============================================
    const GraficosAdicionais = {
        inicializar: function() {
            this.criarGraficoCustoMensal();
            this.criarGraficoVolumeEstado();
            this.criarGraficoTendenciaCusto();
        },
        
        criarGraficoCustoMensal: function() {
            const ctx = document.getElementById('custoMensalChart')?.getContext('2d');
            if (!ctx) return;
            
            if (State.custoMensalChart) State.custoMensalChart.destroy();
            
            const custosPorTransportadora = {};
            const ultimos6Meses = [];
            
            for (let i = 5; i >= 0; i--) {
                const data = new Date();
                data.setMonth(data.getMonth() - i);
                ultimos6Meses.push(data.toLocaleDateString('pt-BR', { month: 'short' }));
            }
            
            CONFIG.transportadoras.forEach(t => {
                const fretesTransportadora = State.fretesData.filter(f => f.transportadora === t.nome);
                const custoTotal = fretesTransportadora.reduce((acc, f) => acc + f.valor, 0);
                custosPorTransportadora[t.nome] = custoTotal / 6;
            });
            
            const topTransportadoras = Object.entries(custosPorTransportadora)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([nome]) => nome);
            
            const datasets = topTransportadoras.map((nome, index) => {
                const transportadora = CONFIG.transportadoras.find(t => t.nome === nome);
                const cor = transportadora?.cor || `hsl(${index * 40}, 70%, 50%)`;
                
                const valores = ultimos6Meses.map((_, i) => {
                    const base = custosPorTransportadora[nome] || 10000;
                    return Math.round(base * (0.8 + (i * 0.1) + (Math.random() * 0.2)));
                });
                
                return {
                    label: nome,
                    data: valores,
                    borderColor: cor,
                    backgroundColor: cor.replace(')', ', 0.1)').replace('rgb', 'rgba'),
                    tension: 0.4,
                    fill: false,
                    pointBackgroundColor: cor,
                    pointBorderColor: 'white',
                    pointBorderWidth: 1,
                    pointRadius: 2,
                    pointHoverRadius: 4
                };
            });
            
            State.custoMensalChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: ultimos6Meses,
                    datasets: datasets
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                label: (context) => {
                                    return `${context.dataset.label}: R$ ${(context.raw/1000).toFixed(0)}k`;
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: { color: 'rgba(255,255,255,0.05)' },
                            ticks: { 
                                color: 'white',
                                font: { size: 8 },
                                callback: (value) => `R$ ${(value/1000).toFixed(0)}k`
                            }
                        },
                        x: {
                            grid: { display: false },
                            ticks: { 
                                color: 'white',
                                font: { size: 8 }
                            }
                        }
                    },
                    elements: {
                        line: { borderWidth: 1.5 },
                        point: { radius: 2, hoverRadius: 4 }
                    }
                }
            });
        },
        
        criarGraficoVolumeEstado: function() {
            const ctx = document.getElementById('volumeEstadoChart')?.getContext('2d');
            if (!ctx) return;
            
            if (State.volumeEstadoChart) State.volumeEstadoChart.destroy();
            
            const entregasPorEstado = {};
            
            State.fretesData.forEach(f => {
                const uf = f.destino.split(', ')[1];
                if (uf) {
                    entregasPorEstado[uf] = (entregasPorEstado[uf] || 0) + 1;
                }
            });
            
            const topEstados = Object.entries(entregasPorEstado)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 8);
            
            const labels = topEstados.map(([uf]) => uf);
            const dados = topEstados.map(([, valor]) => valor);
            
            const cores = dados.map((_, i) => {
                const intensidade = 0.4 + (i * 0.07);
                return `rgba(249, 115, 22, ${intensidade})`;
            });
            
            State.volumeEstadoChart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Entregas',
                        data: dados,
                        backgroundColor: cores,
                        borderColor: '#f97316',
                        borderWidth: 1,
                        borderRadius: 4,
                        barPercentage: 0.6,
                        categoryPercentage: 0.7
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                label: (context) => `${context.raw} entregas`
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: { color: 'rgba(255,255,255,0.05)' },
                            ticks: { 
                                color: 'white',
                                font: { size: 8 },
                                stepSize: 200
                            }
                        },
                        x: {
                            grid: { display: false },
                            ticks: { 
                                color: 'white',
                                font: { size: 8, weight: 'bold' }
                            }
                        }
                    }
                }
            });
        },
        
        criarGraficoTendenciaCusto: function() {
            const ctx = document.getElementById('tendenciaCustoChart')?.getContext('2d');
            if (!ctx) return;
            
            if (State.tendenciaCustoChart) State.tendenciaCustoChart.destroy();
            
            const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'];
            const dados = [2.4, 2.3, 2.1, 2.0, 1.8, 1.6];
            
            State.tendenciaCustoChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: meses,
                    datasets: [{
                        data: dados,
                        borderColor: '#f97316',
                        backgroundColor: 'rgba(249, 115, 22, 0.1)',
                        tension: 0.4,
                        fill: true,
                        pointBackgroundColor: '#f97316',
                        pointBorderColor: 'white',
                        pointBorderWidth: 1,
                        pointRadius: 2,
                        pointHoverRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: { 
                            callbacks: {
                                label: (context) => `R$ ${context.raw} / km`
                            }
                        }
                    },
                    scales: {
                        y: {
                            grid: { color: 'rgba(255,255,255,0.05)' },
                            ticks: { 
                                color: 'white',
                                font: { size: 8 },
                                stepSize: 0.5
                            }
                        },
                        x: {
                            grid: { display: false },
                            ticks: { 
                                color: 'white',
                                font: { size: 8 }
                            }
                        }
                    },
                    elements: {
                        line: { borderWidth: 1.5 },
                        point: { radius: 2 }
                    }
                }
            });
        },
        
        filtrarPorEstado: function(uf) {
            const regioes = {
                'SP': 'sudeste', 'RJ': 'sudeste', 'MG': 'sudeste', 'ES': 'sudeste',
                'PR': 'sul', 'RS': 'sul', 'SC': 'sul',
                'BA': 'nordeste', 'PE': 'nordeste', 'CE': 'nordeste', 'MA': 'nordeste',
                'AM': 'norte', 'PA': 'norte', 'AC': 'norte',
                'GO': 'centro-oeste', 'MT': 'centro-oeste', 'MS': 'centro-oeste', 'DF': 'centro-oeste'
            };
            
            const regiao = regioes[uf];
            if (regiao && DOM.filtroRegiao) {
                DOM.filtroRegiao.value = regiao;
                aplicarFiltros();
                Utils.mostrarNotificacao(`Filtrando entregas para ${uf}`, 'info');
            }
        },
        
        atualizar: function() {
            this.criarGraficoCustoMensal();
            this.criarGraficoVolumeEstado();
            this.criarGraficoTendenciaCusto();
        }
    };

    // ============================================
    // SIMULADOR DE ECONOMIA
    // ============================================
    const Simulador = {
        inicializar: function() {
            DOM.volumeCTE = document.getElementById('volumeCTE');
            DOM.ticketMedio = document.getElementById('ticketMedio');
            DOM.atrasoAtual = document.getElementById('atrasoAtual');
            DOM.volumeValue = document.getElementById('volumeValue');
            DOM.ticketValue = document.getElementById('ticketValue');
            DOM.atrasoValue = document.getElementById('atrasoValue');
            DOM.economiaAnual = document.getElementById('economiaAnual');
            
            if (DOM.volumeCTE && DOM.ticketMedio && DOM.atrasoAtual) {
                DOM.volumeCTE.addEventListener('input', () => this.atualizar());
                DOM.ticketMedio.addEventListener('input', () => this.atualizar());
                DOM.atrasoAtual.addEventListener('input', () => this.atualizar());
                
                setTimeout(() => this.atualizar(), 500);
            }
        },
        
        atualizar: function() {
            const volume = parseInt(DOM.volumeCTE?.value) || 1200;
            const ticket = parseInt(DOM.ticketMedio?.value) || 1850;
            const atraso = parseInt(DOM.atrasoAtual?.value) || 12;
            
            if (DOM.volumeValue) DOM.volumeValue.textContent = volume.toLocaleString();
            if (DOM.ticketValue) DOM.ticketValue.textContent = `R$ ${ticket.toLocaleString()}`;
            if (DOM.atrasoValue) DOM.atrasoValue.textContent = `${atraso}%`;
            
            const faturamentoAnual = volume * ticket * 12;
            const custoAtraso = faturamentoAnual * (atraso / 100) * 0.25;
            const economia = Math.round(custoAtraso * 0.55 / 1000) * 1000;
            
            if (DOM.economiaAnual) {
                if (economia >= 1000000) {
                    DOM.economiaAnual.textContent = `R$ ${(economia / 1000000).toFixed(1)}M`;
                } else {
                    DOM.economiaAnual.textContent = `R$ ${(economia / 1000).toFixed(0)}k`;
                }
                
                DOM.economiaAnual.style.transform = 'scale(1.1)';
                setTimeout(() => {
                    DOM.economiaAnual.style.transform = 'scale(1)';
                }, 200);
            }
        }
    };

    // ============================================
    // SIMULADOR DE CENÁRIO
    // ============================================
    const SimuladorCenario = {
        inicializar: function() {
            DOM.resultadoCenario = document.getElementById('resultadoCenario');
        },
        
        simular: function(tipo) {
            if (!DOM.resultadoCenario) return;
            
            let impacto = '';
            let descricao = '';
            
            switch(tipo) {
                case 'crescimento':
                    impacto = '+R$ 2,4M';
                    descricao = 'Receita adicional anual com 30% mais volume';
                    break;
                case 'troca':
                    impacto = '-R$ 847k';
                    descricao = 'Economia anual trocando transportadora A por B';
                    break;
                case 'prazo':
                    impacto = '+R$ 1,2M';
                    descricao = 'Ganho com redução de 1 dia no prazo médio';
                    break;
                default:
                    impacto = 'R$ 0';
                    descricao = 'Selecione um cenário';
            }
            
            DOM.resultadoCenario.innerHTML = `
                <p class="text-2xs text-gray-400">Impacto financeiro projetado</p>
                <p class="text-xl font-bold text-orange-400">${impacto}</p>
                <p class="text-2xs text-gray-500 mt-1">${descricao}</p>
            `;
            
            DOM.resultadoCenario.style.transform = 'scale(1.02)';
            setTimeout(() => {
                DOM.resultadoCenario.style.transform = 'scale(1)';
            }, 200);
        }
    };

    // ============================================
    // EXECUTIVE SUMMARY
    // ============================================
    const ExecutiveSummary = {
        calcular: function() {
            if (!State.fretesData.length) return;
            
            const totalFretes = State.fretesData.length;
            const entregasAtrasadas = State.fretesData.filter(f => f.status === 'atrasado').length;
            
            const multasEstimadas = Math.round(entregasAtrasadas * 1240);
            const perdaClientes = Math.round(entregasAtrasadas * 1850);
            
            const elementos = {
                'multasValor': `R$ ${(multasEstimadas/1000).toFixed(0)}k`,
                'perdaClientesValor': `R$ ${(perdaClientes/1000).toFixed(0)}k`,
                'retrabalhoValor': 'R$ 87k',
                'atrasosOcultosValor': `R$ ${(multasEstimadas/1000).toFixed(0)}k`
            };
            
            Object.entries(elementos).forEach(([id, valor]) => {
                const el = document.getElementById(id);
                if (el) el.textContent = valor;
            });
        }
    };

    // ============================================
    // EXPORTAR RELATÓRIO PDF
    // ============================================
    function exportarRelatorioPDF() {
        const hoje = new Date().toLocaleDateString('pt-BR');
        
        const totalFretes = State.fretesFiltrados.length;
        const entregues = State.fretesFiltrados.filter(f => f.status === 'entregue').length;
        const emRota = State.fretesFiltrados.filter(f => f.status === 'rota').length;
        const atrasados = State.fretesFiltrados.filter(f => f.status === 'atrasado').length;
        const faturamento = State.fretesFiltrados.reduce((acc, f) => acc + f.valor, 0);
        
        const transportadorasCount = {};
        State.fretesFiltrados.forEach(f => {
            transportadorasCount[f.transportadora] = (transportadorasCount[f.transportadora] || 0) + 1;
        });
        
        const topTransportadoras = Object.entries(transportadorasCount)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([nome, qtd]) => `${nome}: ${qtd} fretes`)
            .join('\n');
        
        const relatorioHTML = `
            <html>
            <head>
                <title>Relatório TMS Lite PRO</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; }
                    h1 { color: #f97316; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .kpi { display: flex; justify-content: space-around; margin: 20px 0; }
                    .kpi-item { text-align: center; }
                    .kpi-value { font-size: 24px; font-weight: bold; color: #f97316; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th { background: #f97316; color: white; padding: 8px; }
                    td { border: 1px solid #ddd; padding: 8px; text-align: center; }
                    .footer { margin-top: 30px; text-align: center; color: #666; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>TMS Lite PRO - Relatório Operacional</h1>
                    <p>Data: ${hoje}</p>
                </div>
                
                <div class="kpi">
                    <div class="kpi-item">
                        <div>Total Fretes</div>
                        <div class="kpi-value">${totalFretes}</div>
                    </div>
                    <div class="kpi-item">
                        <div>Entregues</div>
                        <div class="kpi-value">${entregues}</div>
                    </div>
                    <div class="kpi-item">
                        <div>Em Rota</div>
                        <div class="kpi-value">${emRota}</div>
                    </div>
                    <div class="kpi-item">
                        <div>Atrasados</div>
                        <div class="kpi-value">${atrasados}</div>
                    </div>
                    <div class="kpi-item">
                        <div>Faturamento</div>
                        <div class="kpi-value">R$ ${faturamento.toLocaleString()}</div>
                    </div>
                </div>
                
                <h3>Top Transportadoras</h3>
                <pre>${topTransportadoras}</pre>
                
                <h3>Últimos Fretes</h3>
                <table>
                    <tr>
                        <th>Código</th>
                        <th>Transportadora</th>
                        <th>Status</th>
                        <th>Valor</th>
                    </tr>
                    ${State.fretesFiltrados.slice(0, 10).map(f => `
                        <tr>
                            <td>${f.codigo}</td>
                            <td>${f.transportadora}</td>
                            <td>${f.status}</td>
                            <td>R$ ${f.valor.toLocaleString()}</td>
                        </tr>
                    `).join('')}
                </table>
                
                <div class="footer">
                    <p>Relatório gerado automaticamente pelo TMS Lite PRO</p>
                </div>
            </body>
            </html>
        `;
        
        const novaJanela = window.open('', '_blank');
        novaJanela.document.write(relatorioHTML);
        novaJanela.document.close();
        novaJanela.print();
    }

    // ============================================
    // QR CODE NO MODAL
    // ============================================
    function adicionarQRCodeAoModal(frete) {
        setTimeout(() => {
            const qrDiv = document.createElement('div');
            qrDiv.className = 'mt-4 text-center';
            qrDiv.innerHTML = '<p class="text-xs text-gray-400 mb-2">QR Code de Rastreio</p><div id="qrcode"></div>';
            
            const qrAntigo = document.getElementById('qrcode');
            if (qrAntigo) qrAntigo.remove();
            
            DOM.modalContent.appendChild(qrDiv);
            
            if (typeof QRCode !== 'undefined') {
                new QRCode(document.getElementById("qrcode"), {
                    text: `https://tmslite.com.br/rastreio/${frete.codigo}`,
                    width: 120,
                    height: 120,
                    colorDark: "#f97316",
                    colorLight: "#1f2937",
                });
            }
        }, 100);
    }

    // ============================================
    // PREVISÃO COM IA
    // ============================================
    function calcularPrevisaoIA() {
        const dadosHistorico = [847, 912, 1087, 1243, 987, 1154, 1342, 1287, 1453, 1567, 1489, 1632];
        
        const n = dadosHistorico.length;
        let somaX = 0, somaY = 0, somaXY = 0, somaX2 = 0;
        
        for (let i = 0; i < n; i++) {
            somaX += i + 1;
            somaY += dadosHistorico[i];
            somaXY += (i + 1) * dadosHistorico[i];
            somaX2 += (i + 1) * (i + 1);
        }
        
        const inclinacao = (n * somaXY - somaX * somaY) / (n * somaX2 - somaX * somaX);
        const intercepto = (somaY - inclinacao * somaX) / n;
        
        const previsoes = [];
        for (let i = 1; i <= 3; i++) {
            const previsao = intercepto + inclinacao * (n + i);
            previsoes.push(Math.round(previsao));
        }
        
        return {
            historico: dadosHistorico,
            previsoes: previsoes,
            tendencia: inclinacao > 0 ? 'crescimento' : 'queda',
            confianca: 87
        };
    }

    // ============================================
    // MODO APRESENTAÇÃO
    // ============================================
    const ModoApresentacao = {
        ativar: function() {
            State.modoApresentacaoAtivo = !State.modoApresentacaoAtivo;
            
            if (State.modoApresentacaoAtivo) {
                document.body.classList.add('modo-apresentacao');
                
                State.elementosApresentacao = [
                    ...document.querySelectorAll('.kpi-card-advanced'),
                    ...document.querySelectorAll('.frete-card'),
                    document.getElementById('statusChart'),
                    document.getElementById('heatmapContainer')
                ].filter(el => el);
                
                State.indiceApresentacao = 0;
                this.focarElemento(0);
                
                const nav = document.createElement('div');
                nav.className = 'apresentacao-nav';
                nav.id = 'apresentacaoNav';
                nav.innerHTML = `
                    <button onclick="window.navegarApresentacao(-1)" class="text-white hover:text-orange-500">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <span class="text-white" id="apresentacaoCounter">1/${State.elementosApresentacao.length}</span>
                    <button onclick="window.navegarApresentacao(1)" class="text-white hover:text-orange-500">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                    <button onclick="window.sairApresentacao()" class="text-white hover:text-red-500 ml-4">
                        <i class="fas fa-times"></i>
                    </button>
                `;
                document.body.appendChild(nav);
                
                Utils.mostrarNotificacao('Modo apresentação ativado. Use as setas para navegar.', 'info');
            } else {
                this.sair();
            }
        },
        
        focarElemento: function(index) {
            State.elementosApresentacao.forEach(el => el?.classList.remove('focado'));
            const elemento = State.elementosApresentacao[index];
            if (elemento) {
                elemento.classList.add('focado');
                elemento.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            document.getElementById('apresentacaoCounter').textContent = 
                `${index + 1}/${State.elementosApresentacao.length}`;
        },
        
        navegar: function(direcao) {
            State.indiceApresentacao += direcao;
            if (State.indiceApresentacao < 0) State.indiceApresentacao = State.elementosApresentacao.length - 1;
            if (State.indiceApresentacao >= State.elementosApresentacao.length) State.indiceApresentacao = 0;
            this.focarElemento(State.indiceApresentacao);
        },
        
        sair: function() {
            document.body.classList.remove('modo-apresentacao');
            document.getElementById('apresentacaoNav')?.remove();
            State.elementosApresentacao.forEach(el => el?.classList.remove('focado'));
            State.modoApresentacaoAtivo = false;
        }
    };

    // ============================================
    // TEMA CLARO/ESCURO
    // ============================================
    const Tema = {
        alternar: function() {
            const body = document.body;
            DOM.iconeTema = document.getElementById('iconeTema');
            
            body.classList.toggle('light-mode');
            
            if (body.classList.contains('light-mode')) {
                DOM.iconeTema.classList.remove('fa-moon');
                DOM.iconeTema.classList.add('fa-sun');
                DOM.iconeTema.style.color = '#f97316';
                Utils.mostrarNotificacao('Modo claro ativado', 'info');
            } else {
                DOM.iconeTema.classList.remove('fa-sun');
                DOM.iconeTema.classList.add('fa-moon');
                DOM.iconeTema.style.color = 'white';
                Utils.mostrarNotificacao('Modo escuro ativado', 'info');
            }
            
            localStorage.setItem('tema', body.classList.contains('light-mode') ? 'light' : 'dark');
        },
        
        carregar: function() {
            const temaSalvo = localStorage.getItem('tema');
            if (temaSalvo === 'light') {
                document.body.classList.add('light-mode');
                document.getElementById('iconeTema')?.classList.replace('fa-moon', 'fa-sun');
            }
        }
    };

    // ============================================
    // INICIALIZAÇÃO
    // ============================================
    function inicializarDOM() {
        DOM.fretesGrid = document.getElementById('fretesGrid');
        DOM.totalFretesDisplay = document.getElementById('totalFretesDisplay');
        DOM.totalFretesCount = document.getElementById('totalFretesCount');
        DOM.paginaAtual = document.getElementById('paginaAtual');
        DOM.codigoRastreio = document.getElementById('codigoRastreio');
        DOM.globalSearch = document.getElementById('globalSearch');
        DOM.filtroTransportadora = document.getElementById('filtroTransportadora');
        DOM.filtroStatus = document.getElementById('filtroStatus');
        DOM.filtroRegiao = document.getElementById('filtroRegiao');
        DOM.freteModal = document.getElementById('freteModal');
        DOM.modalCodigo = document.getElementById('modalCodigo');
        DOM.modalContent = document.getElementById('modalContent');
        DOM.heatmapContainer = document.getElementById('heatmapContainer');
        DOM.iaChart = document.getElementById('iaChart');
        DOM.statusChart = document.getElementById('statusChart');
        DOM.custoMensalChart = document.getElementById('custoMensalChart');
        DOM.volumeEstadoChart = document.getElementById('volumeEstadoChart');
        DOM.tendenciaCustoChart = document.getElementById('tendenciaCustoChart');
        DOM.previsaoHoje = document.getElementById('previsaoHoje');
        DOM.tendencia = document.getElementById('tendencia');
        DOM.confidenceBar = document.getElementById('confidenceBar');
        DOM.confidenceValue = document.getElementById('confidenceValue');
        
        DOM.rankingViagens = document.getElementById('rankingViagens');
        DOM.rankingPeso = document.getElementById('rankingPeso');
        DOM.rankingFaturamento = document.getElementById('rankingFaturamento');
        
        if (!DOM.fretesGrid) Utils.error('Elemento fretesGrid não encontrado');
    }

    function inicializarDados() {
        State.fretesData = DataGenerator.gerarFretes();
        State.fretesFiltrados = [...State.fretesData];
    }

    function inicializarFiltros() {
        if (!DOM.filtroTransportadora) return;
        
        CONFIG.transportadoras.forEach(t => {
            const option = document.createElement('option');
            option.value = t.nome;
            option.textContent = t.nome;
            DOM.filtroTransportadora.appendChild(option);
        });
    }

    function inicializarEventListeners() {
        if (DOM.codigoRastreio) {
            DOM.codigoRastreio.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') buscarRastreio();
            });
        }
        
        if (DOM.globalSearch) {
            DOM.globalSearch.addEventListener('input', Utils.debounce((e) => {
                buscarGlobal(e.target.value);
            }, 300));
        }
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && DOM.freteModal && !DOM.freteModal.classList.contains('hidden')) {
                fecharModal();
            }
            
            if (State.modoApresentacaoAtivo) {
                if (e.key === 'ArrowRight') {
                    ModoApresentacao.navegar(1);
                } else if (e.key === 'ArrowLeft') {
                    ModoApresentacao.navegar(-1);
                } else if (e.key === 'Escape') {
                    ModoApresentacao.sair();
                }
            }
            
            // Ctrl + F = Focar na busca
            if (e.ctrlKey && e.key === 'f') {
                e.preventDefault();
                DOM.codigoRastreio?.focus();
                Utils.mostrarNotificacao('Busca rápida ativada', 'info');
            }
            
            // Ctrl + R = Resetar filtros
            if (e.ctrlKey && e.key === 'r') {
                e.preventDefault();
                resetarFiltros();
                Utils.mostrarNotificacao('Filtros resetados', 'success');
            }
            
            // Ctrl + E = Exportar relatório
            if (e.ctrlKey && e.key === 'e') {
                e.preventDefault();
                exportarRelatorioPDF();
            }
            
            // Alt + D = Dashboard
            if (e.altKey && e.key === 'd') {
                e.preventDefault();
                document.getElementById('dashboard')?.scrollIntoView({ behavior: 'smooth' });
            }
            
            // Alt + H = Home
            if (e.altKey && e.key === 'h') {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
        
        if (DOM.freteModal) {
            DOM.freteModal.addEventListener('click', (e) => {
                if (e.target === DOM.freteModal) {
                    fecharModal();
                }
            });
        }
        
        window.addEventListener('beforeunload', () => {
            if (State.intervaloIA) clearInterval(State.intervaloIA);
            if (State.intervalosRanking) clearInterval(State.intervalosRanking);
            State.animationIntervals.forEach(clearInterval);
        });
    }

    // ============================================
    // FUNÇÕES PRINCIPAIS
    // ============================================
    function atualizarKPIs() {
        const hoje = new Date().toISOString().split('T')[0];
        
        const fretesAtivos = State.fretesData.filter(f => f.status !== 'entregue').length;
        const entreguesHoje = State.fretesData.filter(f => f.status === 'entregue' && f.dataEntrega === hoje).length;
        const emRota = State.fretesData.filter(f => f.status === 'rota').length;
        const atrasados = State.fretesData.filter(f => f.status === 'atrasado').length;
        const faturamentoTotal = State.fretesData.reduce((acc, f) => acc + f.valor, 0);
        
        animarNumero('fretesAtivos', fretesAtivos);
        animarNumero('entreguesHoje', entreguesHoje);
        animarNumero('emRota', emRota);
        animarNumero('atrasados', atrasados);
        animarNumero('faturamento', `R$ ${Utils.formatarMoeda(faturamentoTotal)}`);
        
        if (DOM.totalFretesDisplay) {
            DOM.totalFretesDisplay.textContent = State.fretesData.length;
        }
        
        if (DOM.totalFretesCount) {
            DOM.totalFretesCount.textContent = `${State.fretesFiltrados.length} fretes`;
        }
    }

    function animarNumero(elementId, valorFinal) {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        const valorNumerico = parseFloat(valorFinal.toString().replace('R$ ', '').replace(/\./g, '').replace(',', '.'));
        
        if (isNaN(valorNumerico)) {
            element.textContent = valorFinal;
            return;
        }
        
        let valorAtual = 0;
        const incremento = valorNumerico / CONFIG.animationDuration;
        const isMoeda = valorFinal.toString().includes('R$');
        
        const intervalo = setInterval(() => {
            valorAtual += incremento;
            
            if (valorAtual >= valorNumerico) {
                element.textContent = valorFinal;
                clearInterval(intervalo);
                
                const index = State.animationIntervals.indexOf(intervalo);
                if (index > -1) State.animationIntervals.splice(index, 1);
            } else {
                if (isMoeda) {
                    element.textContent = `R$ ${Utils.formatarMoeda(valorAtual)}`;
                } else {
                    element.textContent = Math.round(valorAtual);
                }
            }
        }, 1000 / 60);
        
        State.animationIntervals.push(intervalo);
    }

    function iniciarSimulacaoIA() {
        if (!DOM.iaChart) return;
        
        const ctx = DOM.iaChart.getContext('2d');
        const labels = Array.from({ length: 10 }, (_, i) => `${i * 5}min`);
        
        State.iaChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Previsão de Entregas',
                    data: gerarDadosIA(),
                    borderColor: '#f97316',
                    backgroundColor: 'rgba(249, 115, 22, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#f97316',
                    pointBorderColor: 'white',
                    pointBorderWidth: 1,
                    pointRadius: 2,
                    pointHoverRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: { duration: 500 },
                plugins: {
                    legend: { display: false },
                    tooltip: { 
                        enabled: true,
                        callbacks: {
                            label: (context) => `${context.raw} entregas`
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        ticks: { 
                            color: 'white', 
                            stepSize: 10,
                            font: { size: 8 }
                        }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { 
                            color: 'white',
                            font: { size: 8 }
                        }
                    }
                },
                elements: {
                    line: { borderWidth: 1.5 },
                    point: { radius: 2 }
                }
            }
        });
        
        State.intervaloIA = setInterval(atualizarIA, CONFIG.iaUpdateInterval);
    }

    function gerarDadosIA() {
        return Array.from({ length: 10 }, () => Math.floor(Math.random() * 50 + 20));
    }

    function atualizarIA() {
        if (!State.iaChart) return;
        
        State.iaChart.data.datasets[0].data = gerarDadosIA();
        State.iaChart.update();
        
        const previsao = Math.floor(Math.random() * 50 + 100);
        const tendencia = Math.random() > 0.5 ? 'Alta' : 'Baixa';
        const tendenciaIcon = tendencia === 'Alta' ? '📈' : '📉';
        const tendenciaCor = tendencia === 'Alta' ? 'text-green-400' : 'text-red-400';
        const confianca = Math.floor(Math.random() * 20 + 80);
        
        if (DOM.previsaoHoje) DOM.previsaoHoje.textContent = previsao;
        if (DOM.tendencia) {
            DOM.tendencia.innerHTML = `${tendencia} ${tendenciaIcon}`;
            DOM.tendencia.className = `font-bold ${tendenciaCor}`;
        }
        if (DOM.confidenceBar) DOM.confidenceBar.style.width = confianca + '%';
        if (DOM.confidenceValue) DOM.confidenceValue.textContent = confianca + '%';
    }

    function desenharMapaCalor() {
    if (!DOM.heatmapContainer) return;
    
    DOM.heatmapContainer.innerHTML = '';
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 800 600');
    svg.setAttribute('class', 'w-full h-full bg-gray-900 rounded-lg');
    
    // Definições de gradientes e filtros
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.innerHTML = `
        <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#1a1a1a;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#2d2d2d;stop-opacity:1" />
        </linearGradient>
        <linearGradient id="estadoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#f97316;stop-opacity:0.15" />
            <stop offset="100%" style="stop-color:#fb923c;stop-opacity:0.25" />
        </linearGradient>
        <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
            </feMerge>
        </filter>
        <filter id="shadow">
            <feDropShadow dx="2" dy="2" stdDeviation="2" flood-opacity="0.3"/>
        </filter>
    `;
    svg.appendChild(defs);
    
    // Fundo com gradiente
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('width', '800');
    rect.setAttribute('height', '600');
    rect.setAttribute('fill', 'url(#bgGradient)');
    svg.appendChild(rect);
    
    // ===== MAPA DO BRASIL COM ESTADOS =====
    const estados = [
        // Norte
        { sigla: 'AC', nome: 'Acre', d: 'M220,210 L240,200 L260,210 L270,230 L260,250 L240,260 L220,250 L210,230 L220,210', cor: '#f97316' },
        { sigla: 'AM', nome: 'Amazonas', d: 'M200,150 L250,140 L300,150 L320,180 L310,210 L280,220 L240,230 L200,220 L180,200 L170,170 L200,150', cor: '#f97316' },
        { sigla: 'AP', nome: 'Amapá', d: 'M360,80 L390,70 L410,80 L420,100 L410,120 L380,130 L360,120 L350,100 L360,80', cor: '#f97316' },
        { sigla: 'PA', nome: 'Pará', d: 'M340,140 L380,130 L410,140 L430,160 L440,190 L420,220 L390,230 L360,220 L340,200 L330,170 L340,140', cor: '#f97316' },
        { sigla: 'RO', nome: 'Rondônia', d: 'M250,200 L280,190 L300,200 L310,230 L290,250 L270,250 L250,230 L240,210 L250,200', cor: '#f97316' },
        { sigla: 'RR', nome: 'Roraima', d: 'M280,80 L310,70 L340,80 L350,100 L330,120 L300,110 L280,100 L270,90 L280,80', cor: '#f97316' },
        { sigla: 'TO', nome: 'Tocantins', d: 'M390,210 L420,200 L440,220 L450,250 L430,270 L400,280 L380,260 L370,230 L390,210', cor: '#f97316' },
        
        // Nordeste
        { sigla: 'AL', nome: 'Alagoas', d: 'M560,380 L580,370 L600,380 L610,400 L590,410 L570,400 L560,380', cor: '#f97316' },
        { sigla: 'BA', nome: 'Bahia', d: 'M480,290 L520,280 L560,290 L580,320 L570,350 L540,370 L500,380 L470,370 L450,340 L460,310 L480,290', cor: '#f97316' },
        { sigla: 'CE', nome: 'Ceará', d: 'M570,200 L600,190 L630,200 L640,220 L620,240 L590,240 L570,220 L560,200 L570,200', cor: '#f97316' },
        { sigla: 'MA', nome: 'Maranhão', d: 'M470,180 L510,170 L540,180 L560,200 L540,220 L510,230 L480,220 L460,200 L470,180', cor: '#f97316' },
        { sigla: 'PB', nome: 'Paraíba', d: 'M610,250 L630,240 L650,250 L660,270 L640,280 L620,270 L610,250', cor: '#f97316' },
        { sigla: 'PE', nome: 'Pernambuco', d: 'M590,270 L620,260 L640,270 L650,290 L630,300 L610,290 L590,280 L590,270', cor: '#f97316' },
        { sigla: 'PI', nome: 'Piauí', d: 'M490,210 L520,200 L550,210 L570,230 L550,250 L520,260 L490,250 L470,230 L490,210', cor: '#f97316' },
        { sigla: 'RN', nome: 'Rio Grande do Norte', d: 'M620,210 L650,200 L670,210 L680,230 L660,240 L640,230 L620,220 L620,210', cor: '#f97316' },
        { sigla: 'SE', nome: 'Sergipe', d: 'M570,370 L590,360 L610,370 L620,390 L600,400 L580,390 L570,370', cor: '#f97316' },
        
        // Centro-Oeste
        { sigla: 'DF', nome: 'Distrito Federal', d: 'M430,290 L440,280 L450,290 L440,300 L430,290', cor: '#f97316' },
        { sigla: 'GO', nome: 'Goiás', d: 'M400,250 L430,240 L460,250 L470,280 L450,300 L420,310 L390,300 L380,270 L400,250', cor: '#f97316' },
        { sigla: 'MS', nome: 'Mato Grosso do Sul', d: 'M360,340 L400,330 L430,340 L440,370 L420,400 L380,410 L350,400 L330,370 L340,340 L360,340', cor: '#f97316' },
        { sigla: 'MT', nome: 'Mato Grosso', d: 'M310,210 L350,200 L390,210 L400,240 L380,270 L340,280 L300,270 L280,240 L290,210 L310,210', cor: '#f97316' },
        
        // Sudeste
        { sigla: 'ES', nome: 'Espírito Santo', d: 'M510,410 L530,400 L550,410 L560,430 L540,440 L520,430 L510,410', cor: '#f97316' },
        { sigla: 'MG', nome: 'Minas Gerais', d: 'M440,330 L480,320 L520,330 L540,350 L530,380 L500,390 L460,400 L430,390 L410,370 L400,340 L440,330', cor: '#f97316' },
        { sigla: 'RJ', nome: 'Rio de Janeiro', d: 'M520,430 L540,420 L560,430 L570,450 L550,460 L530,450 L520,430', cor: '#f97316' },
        { sigla: 'SP', nome: 'São Paulo', d: 'M470,410 L500,400 L530,410 L540,430 L520,450 L490,460 L460,450 L450,430 L470,410', cor: '#f97316' },
        
        // Sul
        { sigla: 'PR', nome: 'Paraná', d: 'M450,460 L480,450 L510,460 L520,480 L500,500 L470,500 L450,490 L440,470 L450,460', cor: '#f97316' },
        { sigla: 'RS', nome: 'Rio Grande do Sul', d: 'M430,520 L470,510 L500,520 L510,540 L490,560 L460,570 L430,560 L420,540 L430,520', cor: '#f97316' },
        { sigla: 'SC', nome: 'Santa Catarina', d: 'M450,490 L480,480 L500,490 L510,510 L490,520 L470,520 L460,500 L450,490', cor: '#f97316' }
    ];
    
    // Desenhar todos os estados com gradiente
    estados.forEach(estado => {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', estado.d);
        path.setAttribute('fill', 'url(#estadoGradient)');
        path.setAttribute('stroke', '#f97316');
        path.setAttribute('stroke-width', '1.5');
        path.setAttribute('opacity', '0.8');
        path.setAttribute('data-estado', estado.sigla);
        path.setAttribute('class', 'estado-path');
        path.setAttribute('filter', 'url(#shadow)');
        
        // Tooltip com nome do estado
        const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
        title.textContent = estado.nome;
        path.appendChild(title);
        
        // Eventos de hover
        path.addEventListener('mouseenter', function() {
            this.setAttribute('fill', '#f97316');
            this.setAttribute('opacity', '0.4');
            this.setAttribute('stroke-width', '2.5');
        });
        
        path.addEventListener('mouseleave', function() {
            this.setAttribute('fill', 'url(#estadoGradient)');
            this.setAttribute('opacity', '0.8');
            this.setAttribute('stroke-width', '1.5');
        });
        
        svg.appendChild(path);
    });
    
    // Adicionar as siglas dos estados
    const posicoesSiglas = [
        // Norte
        { sigla: 'AC', x: 235, y: 230 },
        { sigla: 'AM', x: 250, y: 180 },
        { sigla: 'AP', x: 390, y: 105 },
        { sigla: 'PA', x: 390, y: 180 },
        { sigla: 'RO', x: 280, y: 220 },
        { sigla: 'RR', x: 315, y: 95 },
        { sigla: 'TO', x: 420, y: 240 },
        
        // Nordeste
        { sigla: 'AL', x: 585, y: 390 },
        { sigla: 'BA', x: 520, y: 330 },
        { sigla: 'CE', x: 605, y: 215 },
        { sigla: 'MA', x: 505, y: 200 },
        { sigla: 'PB', x: 635, y: 260 },
        { sigla: 'PE', x: 620, y: 280 },
        { sigla: 'PI', x: 520, y: 230 },
        { sigla: 'RN', x: 645, y: 220 },
        { sigla: 'SE', x: 590, y: 380 },
        
        // Centro-Oeste
        { sigla: 'DF', x: 440, y: 290 },
        { sigla: 'GO', x: 425, y: 280 },
        { sigla: 'MS', x: 380, y: 370 },
        { sigla: 'MT', x: 330, y: 240 },
        
        // Sudeste
        { sigla: 'ES', x: 530, y: 420 },
        { sigla: 'MG', x: 470, y: 360 },
        { sigla: 'RJ', x: 540, y: 440 },
        { sigla: 'SP', x: 490, y: 430 },
        
        // Sul
        { sigla: 'PR', x: 480, y: 480 },
        { sigla: 'RS', x: 465, y: 540 },
        { sigla: 'SC', x: 480, y: 500 }
    ];
    
    posicoesSiglas.forEach(pos => {
        // Sombra da sigla
        const bgText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        bgText.setAttribute('x', pos.x + 1);
        bgText.setAttribute('y', pos.y + 1);
        bgText.setAttribute('fill', 'black');
        bgText.setAttribute('font-size', '12');
        bgText.setAttribute('font-weight', 'bold');
        bgText.setAttribute('text-anchor', 'middle');
        bgText.setAttribute('opacity', '0.5');
        bgText.textContent = pos.sigla;
        
        // Sigla principal
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', pos.x);
        text.setAttribute('y', pos.y);
        text.setAttribute('fill', 'white');
        text.setAttribute('font-size', '12');
        text.setAttribute('font-weight', 'bold');
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('class', 'estado-sigla');
        text.setAttribute('filter', 'url(#glow)');
        text.textContent = pos.sigla;
        
        svg.appendChild(bgText);
        svg.appendChild(text);
    });
    
    // Adicionar linhas de conexão entre capitais (opcional)
    const conexoes = [
        { x1: 470, y1: 430, x2: 540, y2: 440 }, // SP-RJ
        { x1: 470, y1: 430, x2: 530, y2: 420 }, // SP-ES
        { x1: 470, y1: 430, x2: 440, y2: 290 }, // SP-DF
        { x1: 540, y1: 440, x2: 520, y2: 330 }, // RJ-BA
        { x1: 520, y1: 330, x2: 605, y2: 215 }, // BA-CE
        { x1: 390, y1: 180, x2: 505, y2: 200 }, // PA-MA
        { x1: 480, y1: 480, x2: 465, y2: 540 }  // PR-RS
    ];
    
    conexoes.forEach(conn => {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', conn.x1);
        line.setAttribute('y1', conn.y1);
        line.setAttribute('x2', conn.x2);
        line.setAttribute('y2', conn.y2);
        line.setAttribute('stroke', '#f97316');
        line.setAttribute('stroke-width', '1');
        line.setAttribute('opacity', '0.2');
        line.setAttribute('stroke-dasharray', '5,3');
        svg.appendChild(line);
    });
    
    // Legenda
    const legendGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    legendGroup.setAttribute('transform', 'translate(20, 20)');
    
    const legendBg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    legendBg.setAttribute('x', '0');
    legendBg.setAttribute('y', '0');
    legendBg.setAttribute('width', '180');
    legendBg.setAttribute('height', '90');
    legendBg.setAttribute('fill', '#1f2937');
    legendBg.setAttribute('opacity', '0.9');
    legendBg.setAttribute('rx', '8');
    
    const legendTitle = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    legendTitle.setAttribute('x', '10');
    legendTitle.setAttribute('y', '20');
    legendTitle.setAttribute('fill', 'white');
    legendTitle.setAttribute('font-size', '11');
    legendTitle.setAttribute('font-weight', 'bold');
    legendTitle.textContent = 'Intensidade de entregas';
    
    const legendItem1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    legendItem1.setAttribute('cx', '15');
    legendItem1.setAttribute('cy', '40');
    legendItem1.setAttribute('r', '6');
    legendItem1.setAttribute('fill', '#f97316');
    legendItem1.setAttribute('opacity', '0.9');
    
    const legendText1 = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    legendText1.setAttribute('x', '30');
    legendText1.setAttribute('y', '44');
    legendText1.setAttribute('fill', 'white');
    legendText1.setAttribute('font-size', '10');
    legendText1.textContent = 'Alta (150+ fretes)';
    
    const legendItem2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    legendItem2.setAttribute('cx', '15');
    legendItem2.setAttribute('cy', '60');
    legendItem2.setAttribute('r', '6');
    legendItem2.setAttribute('fill', '#f97316');
    legendItem2.setAttribute('opacity', '0.6');
    
    const legendText2 = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    legendText2.setAttribute('x', '30');
    legendText2.setAttribute('y', '64');
    legendText2.setAttribute('fill', 'white');
    legendText2.setAttribute('font-size', '10');
    legendText2.textContent = 'Média (50-149)';
    
    const legendItem3 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    legendItem3.setAttribute('cx', '15');
    legendItem3.setAttribute('cy', '80');
    legendItem3.setAttribute('r', '6');
    legendItem3.setAttribute('fill', '#f97316');
    legendItem3.setAttribute('opacity', '0.3');
    
    const legendText3 = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    legendText3.setAttribute('x', '30');
    legendText3.setAttribute('y', '84');
    legendText3.setAttribute('fill', 'white');
    legendText3.setAttribute('font-size', '10');
    legendText3.textContent = 'Baixa (0-49)';
    
    legendGroup.appendChild(legendBg);
    legendGroup.appendChild(legendTitle);
    legendGroup.appendChild(legendItem1);
    legendGroup.appendChild(legendText1);
    legendGroup.appendChild(legendItem2);
    legendGroup.appendChild(legendText2);
    legendGroup.appendChild(legendItem3);
    legendGroup.appendChild(legendText3);
    
    svg.appendChild(legendGroup);
    
    DOM.heatmapContainer.appendChild(svg);
}

    function filtrarMapa(transportadora) {
        const circles = document.querySelectorAll('#heatmapContainer circle');
        const lines = document.querySelectorAll('#heatmapContainer line');
        
        if (DOM.heatmapContainer) {
            DOM.heatmapContainer.style.opacity = '0.7';
            setTimeout(() => {
                DOM.heatmapContainer.style.opacity = '1';
            }, 300);
        }
        
        if (transportadora === 'todas') {
            circles.forEach(c => {
                c.style.opacity = c.getAttribute('opacity') || '0.6';
                c.style.animation = 'pulse 2s infinite';
            });
            lines.forEach(l => l.style.opacity = '0.3');
        } else {
            circles.forEach((c, index) => {
                if (index % 2 === 0) {
                    c.style.opacity = '0.9';
                    c.style.animation = 'pulse 1.5s infinite';
                } else {
                    c.style.opacity = '0.2';
                    c.style.animation = 'none';
                }
            });
            
            lines.forEach((l, index) => {
                l.style.opacity = index % 2 === 0 ? '0.4' : '0.1';
            });
        }
    }

    function atualizarGrid() {
        if (!DOM.fretesGrid) return;
        
        const inicio = (State.paginaAtual - 1) * CONFIG.itemsPorPagina;
        const fim = inicio + CONFIG.itemsPorPagina;
        const fretesPagina = State.fretesFiltrados.slice(inicio, fim);
        
        const totalPaginas = Math.ceil(State.fretesFiltrados.length / CONFIG.itemsPorPagina);
        
        if (DOM.paginaAtual) {
            DOM.paginaAtual.textContent = `Página ${State.paginaAtual} de ${totalPaginas}`;
        }
        
        if (fretesPagina.length === 0) {
            DOM.fretesGrid.innerHTML = `
                <div class="col-span-3 text-center py-12 text-gray-400">
                    <i class="fas fa-search text-5xl mb-4 text-orange-500/50"></i>
                    <p class="text-xl">Nenhum frete encontrado</p>
                </div>
            `;
        } else {
            DOM.fretesGrid.innerHTML = fretesPagina.map(frete => criarCardFrete(frete)).join('');
        }
    }

    function criarCardFrete(frete) {
        const statusClass = {
            'entregue': 'status-entregue',
            'rota': 'status-rota',
            'atrasado': 'status-atrasado',
            'processando': 'status-processando'
        }[frete.status];
        
        const statusText = {
            'entregue': '✅ Entregue',
            'rota': '🚚 Em Rota',
            'atrasado': '⚠️ Atrasado',
            'processando': '⏳ Processando'
        }[frete.status];
        
        const pesoEmTon = (frete.peso / 1000).toFixed(1);
        
        return `
            <div class="frete-card ${frete.status} cursor-pointer" onclick="abrirModal(${frete.id})">
                <div class="flex justify-between items-start mb-3">
                    <div>
                        <div class="text-xs text-gray-400">${frete.codigo}</div>
                        <h3 class="font-bold">${frete.transportadora}</h3>
                    </div>
                    <span class="status-badge ${statusClass}">${statusText}</span>
                </div>
                
                <div class="grid grid-cols-2 gap-2 mb-3 text-sm">
                    <div>
                        <i class="fas fa-map-pin text-orange-500 text-xs mr-1"></i>
                        <span class="text-gray-400">Origem:</span>
                        <span class="block text-xs truncate">${frete.origemCidade || frete.origem.split(',')[0]}</span>
                    </div>
                    <div>
                        <i class="fas fa-flag-checkered text-orange-500 text-xs mr-1"></i>
                        <span class="text-gray-400">Destino:</span>
                        <span class="block text-xs truncate">${frete.destinoCidade || frete.destino.split(',')[0]}</span>
                    </div>
                </div>
                
                <div class="flex justify-between items-center text-xs border-t border-orange-500/20 pt-2">
                    <span class="text-gray-400">
                        <i class="fas fa-weight-hanging mr-1"></i>${pesoEmTon} ton
                    </span>
                    <span class="text-orange-500 font-bold">
                        R$ ${Utils.formatarMoeda(frete.valor)}
                    </span>
                    <span class="text-gray-400">
                        <i class="far fa-calendar mr-1"></i>${Utils.formatarData(frete.previsao)}
                    </span>
                </div>
            </div>
        `;
    }

    function mudarPagina(direcao) {
        const totalPaginas = Math.ceil(State.fretesFiltrados.length / CONFIG.itemsPorPagina);
        
        if (direcao === 'proxima' && State.paginaAtual < totalPaginas) {
            State.paginaAtual++;
        } else if (direcao === 'anterior' && State.paginaAtual > 1) {
            State.paginaAtual--;
        }
        
        atualizarGrid();
        
        if (DOM.fretesGrid) {
            DOM.fretesGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    function aplicarFiltros() {
        const transportadora = DOM.filtroTransportadora ? DOM.filtroTransportadora.value : 'todas';
        const status = DOM.filtroStatus ? DOM.filtroStatus.value : 'todos';
        const regiao = DOM.filtroRegiao ? DOM.filtroRegiao.value : 'todas';
        
        State.fretesFiltrados = State.fretesData.filter(frete => {
            if (transportadora !== 'todas' && frete.transportadora !== transportadora) return false;
            if (status !== 'todos' && frete.status !== status) return false;
            if (regiao !== 'todas' && frete.origemRegiao !== regiao && frete.destinoRegiao !== regiao) return false;
            return true;
        });
        
        State.paginaAtual = 1;
        atualizarGrid();
        atualizarGraficos();
        GraficosAdicionais.atualizar();
    }

    function resetarFiltros() {
        if (DOM.filtroTransportadora) DOM.filtroTransportadora.value = 'todas';
        if (DOM.filtroStatus) DOM.filtroStatus.value = 'todos';
        if (DOM.filtroRegiao) DOM.filtroRegiao.value = 'todas';
        
        State.fretesFiltrados = [...State.fretesData];
        State.paginaAtual = 1;
        atualizarGrid();
        atualizarGraficos();
        GraficosAdicionais.atualizar();
    }

    function buscarRastreio() {
        if (!DOM.codigoRastreio) return;
        
        const codigo = DOM.codigoRastreio.value.toUpperCase().trim();
        
        if (!codigo) {
            Utils.mostrarNotificacao('Digite um código de rastreio', 'warning');
            return;
        }
        
        const frete = State.fretesData.find(f => f.codigo === codigo);
        
        if (frete) {
            abrirModal(frete.id);
            DOM.codigoRastreio.value = '';
        } else {
            Utils.mostrarNotificacao(`Código ${codigo} não encontrado`, 'error');
        }
    }

    function buscarGlobal(termo) {
        if (!termo || termo.length < 2) {
            State.fretesFiltrados = [...State.fretesData];
        } else {
            termo = termo.toLowerCase();
            State.fretesFiltrados = State.fretesData.filter(f => 
                f.codigo.toLowerCase().includes(termo) ||
                f.cliente.toLowerCase().includes(termo) ||
                f.transportadora.toLowerCase().includes(termo) ||
                (f.motorista && f.motorista.toLowerCase().includes(termo))
            );
        }
        
        State.paginaAtual = 1;
        atualizarGrid();
    }

    function abrirModal(id) {
        const frete = State.fretesData.find(f => f.id === id);
        if (!frete || !DOM.modalCodigo || !DOM.modalContent || !DOM.freteModal) return;
        
        DOM.modalCodigo.textContent = frete.codigo;
        
        const statusClass = {
            'entregue': 'status-entregue',
            'rota': 'status-rota',
            'atrasado': 'status-atrasado',
            'processando': 'status-processando'
        }[frete.status];
        
        const statusText = {
            'entregue': '✅ Entregue',
            'rota': '🚚 Em Rota',
            'atrasado': '⚠️ Atrasado',
            'processando': '⏳ Processando'
        }[frete.status];
        
        const pesoEmTon = (frete.peso / 1000).toFixed(2);
        const valorPorKg = (frete.valor / frete.peso).toFixed(2);
        
        DOM.modalContent.innerHTML = `
            <div class="grid grid-cols-2 gap-6">
                <div><p class="text-gray-400 text-sm">Transportadora</p><p class="font-semibold">${frete.transportadora}</p></div>
                <div><p class="text-gray-400 text-sm">Status</p><span class="status-badge ${statusClass} mt-1">${statusText}</span></div>
                <div><p class="text-gray-400 text-sm">Cliente</p><p class="font-semibold">${frete.cliente}</p></div>
                <div><p class="text-gray-400 text-sm">Motorista</p><p class="font-semibold">${frete.motorista}</p></div>
                <div><p class="text-gray-400 text-sm">Placa</p><p class="font-semibold">${frete.placa}</p></div>
                <div><p class="text-gray-400 text-sm">Distância</p><p class="font-semibold">${frete.distancia} km</p></div>
            </div>
            
            <div class="grid grid-cols-2 gap-6 mt-4 pt-4 border-t border-orange-500/30">
                <div><p class="text-gray-400 text-sm">Origem</p><p class="font-semibold">${frete.origem}</p></div>
                <div><p class="text-gray-400 text-sm">Destino</p><p class="font-semibold">${frete.destino}</p></div>
                <div><p class="text-gray-400 text-sm">Coleta</p><p class="font-semibold">${Utils.formatarData(frete.dataColeta)}</p></div>
                <div><p class="text-gray-400 text-sm">Previsão</p><p class="font-semibold">${Utils.formatarData(frete.previsao)}</p></div>
            </div>
            
            <div class="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-orange-500/30 bg-orange-500/5 rounded-lg p-4">
                <div class="text-center"><p class="text-gray-400 text-sm">Peso</p><p class="text-xl font-bold text-orange-500">${pesoEmTon} ton</p></div>
                <div class="text-center"><p class="text-gray-400 text-sm">Valor</p><p class="text-xl font-bold text-orange-500">R$ ${Utils.formatarMoeda(frete.valor)}</p></div>
                <div class="text-center"><p class="text-gray-400 text-sm">Valor/kg</p><p class="text-xl font-bold text-orange-500">R$ ${valorPorKg}</p></div>
            </div>
            
            ${frete.observacao ? `<div class="mt-4 p-3 bg-red-500/10 border border-red-500 rounded-lg"><p class="text-red-400 text-sm"><i class="fas fa-exclamation-triangle mr-2"></i>${frete.observacao}</p></div>` : ''}
        `;
        
        adicionarQRCodeAoModal(frete);
        DOM.freteModal.classList.remove('hidden');
    }

    function fecharModal() {
        if (DOM.freteModal) {
            DOM.freteModal.classList.add('hidden');
        }
    }

    function atualizarGraficos() {
        if (!DOM.statusChart) return;
        
        const statusCount = {
            entregue: State.fretesFiltrados.filter(f => f.status === 'entregue').length,
            rota: State.fretesFiltrados.filter(f => f.status === 'rota').length,
            atrasado: State.fretesFiltrados.filter(f => f.status === 'atrasado').length,
            processando: State.fretesFiltrados.filter(f => f.status === 'processando').length
        };
        
        const ctx = DOM.statusChart.getContext('2d');
        
        if (State.statusChart) State.statusChart.destroy();
        
        State.statusChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Entregue', 'Em Rota', 'Atrasado', 'Processando'],
                datasets: [{
                    data: [statusCount.entregue, statusCount.rota, statusCount.atrasado, statusCount.processando],
                    backgroundColor: ['#10b981', '#f59e0b', '#ef4444', '#6b7280'],
                    borderColor: 'transparent',
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                cutout: '65%',
                plugins: {
                    legend: { position: 'bottom', labels: { color: 'white', font: { size: 10 } } },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const value = context.raw;
                                const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                                return `${context.label}: ${value} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }

    function atualizarDashboard() {
        atualizarKPIs();
        Rankings.atualizar();
        atualizarGrid();
        atualizarGraficos();
        GraficosAdicionais.atualizar();
        ExecutiveSummary.calcular();
    }

    // ============================================
    // INICIALIZAÇÃO PRINCIPAL
    // ============================================
    function inicializar() {
        Utils.log('Inicializando sistema...');
        
        inicializarDOM();
        inicializarDados();
        inicializarFiltros();
        inicializarEventListeners();
        
        if (typeof AOS !== 'undefined') {
            AOS.init({
                duration: 800,
                once: true,
                offset: 100
            });
        }
        
        atualizarDashboard();
        iniciarSimulacaoIA();
        desenharMapaCalor();
        
        Rankings.atualizar();
        Rankings.iniciarAtualizacaoAutomatica();
        GraficosAdicionais.inicializar();
        Simulador.inicializar();
        SimuladorCenario.inicializar();
        Tema.carregar();
        
        Utils.log('Sistema inicializado com sucesso');
    }

    // ============================================
    // EXPOR FUNÇÕES GLOBAIS
    // ============================================
    window.buscarRastreio = buscarRastreio;
    window.aplicarFiltros = aplicarFiltros;
    window.resetarFiltros = resetarFiltros;
    window.mudarPagina = mudarPagina;
    window.abrirModal = abrirModal;
    window.fecharModal = fecharModal;
    window.filtrarMapa = filtrarMapa;
    window.exportarRelatorioPDF = exportarRelatorioPDF;
    window.toggleTema = () => Tema.alternar();
    window.modoApresentacao = () => ModoApresentacao.ativar();
    window.simularCenario = (tipo) => SimuladorCenario.simular(tipo);
    window.navegarApresentacao = (direcao) => ModoApresentacao.navegar(direcao);
    window.sairApresentacao = () => ModoApresentacao.sair();
    window.Rankings = Rankings;

    // ============================================
    // INICIAR APLICAÇÃO
    // ============================================
    document.addEventListener('DOMContentLoaded', inicializar);

})();