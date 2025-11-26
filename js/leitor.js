// Gerenciamento da página do Leitor

let allCatalogo = [];
let selectedBookId = null;

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    loadCatalogo();
    loadMeusEmprestimos();
    loadHistorico();

    // Configura busca de livros com debounce
    const searchInput = document.getElementById('searchBooks');
    if (searchInput) {
        searchInput.addEventListener('input', utils.debounce(() => {
            applyFilters();
        }, 300));
    }
});

// Gerenciamento de Tabs
function showTab(tabName) {
    // Esconde todas as tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // Remove active de todos os botões
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
    });

    // Mostra a tab selecionada
    const selectedTab = document.getElementById(`${tabName}-tab`);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }

    // Ativa o botão correspondente
    event.target.classList.add('active');

    // Carrega dados específicos da tab
    if (tabName === 'emprestimos') {
        loadMeusEmprestimos();
    } else if (tabName === 'historico') {
        loadHistorico();
    }
}

// ===== CATÁLOGO DE LIVROS =====

async function loadCatalogo() {
    try {
        utils.showLoading('catalogoLoading');

        const response = await api.get(API_CONFIG.ENDPOINTS.LIVROS);
        const rawBooks = response.livros || response.books || response;
        allCatalogo = rawBooks.map(book => utils.normalizeBook(book));

        // Popula filtro de categorias
        populateCategories();

        displayCatalogo(allCatalogo);
        utils.hideLoading('catalogoLoading');

    } catch (error) {
        console.error('Erro ao carregar catálogo:', error);
        utils.hideLoading('catalogoLoading');
        document.getElementById('catalogoList').innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-circle"></i>
                <h3>Erro ao carregar catálogo</h3>
                <p>${error.message}</p>
            </div>
        `;
    }
}

function populateCategories() {
    const categorias = [...new Set(allCatalogo
        .filter(book => book.categoria)
        .map(book => book.categoria))];

    const selectCategoria = document.getElementById('filterCategoria');

    // Limpa opções existentes (exceto a primeira)
    while (selectCategoria.options.length > 1) {
        selectCategoria.remove(1);
    }

    // Adiciona categorias
    categorias.forEach(categoria => {
        const option = document.createElement('option');
        option.value = categoria;
        option.textContent = categoria;
        selectCategoria.appendChild(option);
    });
}

function displayCatalogo(livros) {
    const container = document.getElementById('catalogoList');

    if (!livros || livros.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-book"></i>
                <h3>Nenhum livro encontrado</h3>
                <p>Tente ajustar os filtros de busca</p>
            </div>
        `;
        return;
    }

    container.innerHTML = livros.map(book => `
        <div class="book-card" onclick="showBookDetails(${book.id})">
            <div class="book-card-header">
                <div>
                    <h3 class="book-card-title">${book.titulo}</h3>
                    <p class="book-card-author">
                        <i class="fas fa-user"></i>
                        ${book.autor}
                    </p>
                </div>
                <span class="badge ${book.quantidadeDisponivel > 0 ? 'badge-success' : 'badge-danger'}">
                    ${book.quantidadeDisponivel > 0 ? 'Disponível' : 'Indisponível'}
                </span>
            </div>
            
            <div class="book-card-info">
                ${book.categoria ? `
                    <div class="book-info-item">
                        <i class="fas fa-tag"></i>
                        <span>${book.categoria}</span>
                    </div>
                ` : ''}
                ${book.editora ? `
                    <div class="book-info-item">
                        <i class="fas fa-building"></i>
                        <span>${book.editora}</span>
                    </div>
                ` : ''}
                ${book.anoPublicacao ? `
                    <div class="book-info-item">
                        <i class="fas fa-calendar"></i>
                        <span>${book.anoPublicacao}</span>
                    </div>
                ` : ''}
                <div class="book-info-item">
                    <i class="fas fa-layer-group"></i>
                    <span>${book.quantidadeDisponivel} ${book.quantidadeDisponivel === 1 ? 'exemplar disponível' : 'exemplares disponíveis'}</span>
                </div>
            </div>

            ${book.descricao ? `
                <p style="font-size: 13px; color: var(--secondary-color); margin-top: 12px; line-height: 1.5;">
                    ${book.descricao.length > 100 ? book.descricao.substring(0, 100) + '...' : book.descricao}
                </p>
            ` : ''}
        </div>
    `).join('');
}

function applyFilters() {
    const searchTerm = document.getElementById('searchBooks').value.toLowerCase();
    const categoria = document.getElementById('filterCategoria').value;
    const disponibilidade = document.getElementById('filterDisponibilidade').value;

    let filtered = allCatalogo;

    // Filtro de busca
    if (searchTerm) {
        filtered = filtered.filter(book =>
            book.titulo.toLowerCase().includes(searchTerm) ||
            book.autor.toLowerCase().includes(searchTerm) ||
            book.isbn.includes(searchTerm) ||
            (book.categoria && book.categoria.toLowerCase().includes(searchTerm))
        );
    }

    // Filtro de categoria
    if (categoria) {
        filtered = filtered.filter(book => book.categoria === categoria);
    }

    // Filtro de disponibilidade
    if (disponibilidade === 'disponivel') {
        filtered = filtered.filter(book => book.quantidadeDisponivel > 0);
    }

    displayCatalogo(filtered);
}

// Modal de Detalhes do Livro
async function showBookDetails(bookId) {
    try {
        selectedBookId = bookId;
        const book = allCatalogo.find(b => b.id === bookId);

        if (!book) {
            alert('Livro não encontrado');
            return;
        }

        const detailsContent = document.getElementById('bookDetailsContent');
        detailsContent.innerHTML = `
            <div style="margin-bottom: 24px;">
                <h3 style="font-size: 24px; margin-bottom: 8px;">${book.titulo}</h3>
                <p style="font-size: 16px; color: var(--secondary-color);">
                    <i class="fas fa-user"></i> ${book.autor}
                </p>
            </div>

            <div class="book-details-grid">
                <div class="book-detail-item">
                    <div class="book-detail-label">ISBN</div>
                    <div class="book-detail-value">${book.isbn}</div>
                </div>
                
                ${book.editora ? `
                    <div class="book-detail-item">
                        <div class="book-detail-label">Editora</div>
                        <div class="book-detail-value">${book.editora}</div>
                    </div>
                ` : ''}
                
                ${book.anoPublicacao ? `
                    <div class="book-detail-item">
                        <div class="book-detail-label">Ano de Publicação</div>
                        <div class="book-detail-value">${book.anoPublicacao}</div>
                    </div>
                ` : ''}
                
                ${book.categoria ? `
                    <div class="book-detail-item">
                        <div class="book-detail-label">Categoria</div>
                        <div class="book-detail-value">${book.categoria}</div>
                    </div>
                ` : ''}
                
                <div class="book-detail-item">
                    <div class="book-detail-label">Disponibilidade</div>
                    <div class="book-detail-value">
                        <span class="badge ${book.quantidadeDisponivel > 0 ? 'badge-success' : 'badge-danger'}">
                            ${book.quantidadeDisponivel}/${book.quantidadeTotal} disponíveis
                        </span>
                    </div>
                </div>
                
                ${book.localizacao ? `
                    <div class="book-detail-item">
                        <div class="book-detail-label">Localização</div>
                        <div class="book-detail-value">${book.localizacao}</div>
                    </div>
                ` : ''}
            </div>

            ${book.descricao ? `
                <div style="margin-top: 24px;">
                    <div class="book-detail-label" style="margin-bottom: 8px;">Descrição</div>
                    <p style="line-height: 1.6; color: var(--dark-color);">${book.descricao}</p>
                </div>
            ` : ''}
        `;

        // Habilita/desabilita botão de empréstimo
        const btnSolicitar = document.getElementById('solicitarEmprestimoBtn');
        if (book.quantidadeDisponivel > 0) {
            btnSolicitar.disabled = false;
            btnSolicitar.style.display = 'inline-flex';
        } else {
            btnSolicitar.disabled = true;
            btnSolicitar.style.display = 'none';
        }

        document.getElementById('bookDetailsModal').classList.add('active');
    } catch (error) {
        console.error('Erro ao carregar detalhes do livro:', error);
        alert('Erro ao carregar detalhes do livro');
    }
}

function closeBookDetailsModal() {
    document.getElementById('bookDetailsModal').classList.remove('active');
    selectedBookId = null;
}

async function solicitarEmprestimo(selectedBookId) {
    if (!selectedBookId) return;

    if (!confirm('Deseja solicitar o empréstimo deste livro?')) {
        return;
    }

    try {
        await api.post(API_CONFIG.ENDPOINTS.SOLICITAR_EMPRESTIMO, {
            livroId: selectedBookId
        });

        alert('Empréstimo solicitado com sucesso!');
        closeBookDetailsModal();
        loadCatalogo();
        loadMeusEmprestimos();
    } catch (error) {
        console.error('Erro ao solicitar empréstimo:', error);
        alert(error.message || 'Erro ao solicitar empréstimo');
    }
}

// ===== MEUS EMPRÉSTIMOS =====

async function loadMeusEmprestimos() {
    try {
        utils.showLoading('emprestimosLoading');

        const response = await api.get(API_CONFIG.ENDPOINTS.MEUS_EMPRESTIMOS);
        const rawLoans = response.emprestimos || response.loans || response;
        const emprestimos = rawLoans.map(loan => utils.normalizeLoan(loan));

        // Filtra apenas empréstimos ativos
        const ativos = emprestimos.filter(e =>
            e.status === 'active' || e.status === 'ativo' ||
            e.status === 'approved' || e.status === 'aprovado' ||
            e.status === 'pending_return' || e.status === 'pendente_devolucao'
        );

        displayMeusEmprestimos(ativos);
        utils.hideLoading('emprestimosLoading');

    } catch (error) {
        console.error('Erro ao carregar empréstimos:', error);
        utils.hideLoading('emprestimosLoading');
        document.getElementById('emprestimosList').innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-circle"></i>
                <h3>Erro ao carregar empréstimos</h3>
                <p>${error.message}</p>
            </div>
        `;
    }
}

function displayMeusEmprestimos(emprestimos) {
    const container = document.getElementById('emprestimosList');

    if (!emprestimos || emprestimos.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-book-open"></i>
                <h3>Você não possui empréstimos ativos</h3>
                <p>Explore o catálogo e solicite um empréstimo</p>
            </div>
        `;
        return;
    }

    container.innerHTML = emprestimos.map(emp => {
        const diasRestantes = utils.calcularDiasRestantes(emp.dataLimite);
        const atrasado = diasRestantes < 0;

        return `
            <div class="emprestimo-card ${atrasado ? 'atrasado' : ''}">
                <div class="emprestimo-card-header">
                    <h3 class="emprestimo-title">${emp.livro?.titulo || emp.livroTitulo || 'Título não disponível'}</h3>
                    <span class="badge ${emp.status === 'pendente_devolucao' ? 'badge-warning' : atrasado ? 'badge-danger' : 'badge-info'}">
                        ${emp.status === 'pendente_devolucao' ? 'Aguardando Devolução' : atrasado ? 'Atrasado' : 'Ativo'}
                    </span>
                </div>

                <div class="emprestimo-info">
                    <div class="emprestimo-info-item">
                        <i class="fas fa-user"></i>
                        <strong>Autor:</strong> ${emp.livro?.autor || emp.livroAutor || '-'}
                    </div>
                    
                    <div class="emprestimo-info-item">
                        <i class="fas fa-calendar-check"></i>
                        <strong>Emprestado em:</strong> ${utils.formatDate(emp.dataEmprestimo)}
                    </div>
                    
                    <div class="emprestimo-info-item">
                        <i class="fas fa-calendar-times"></i>
                        <strong>Data limite:</strong> ${utils.formatDate(emp.dataLimite)}
                    </div>
                    
                    <div class="emprestimo-info-item">
                        <i class="fas fa-clock"></i>
                        <strong>Status:</strong>
                        <span class="${atrasado ? 'text-danger' : diasRestantes <= 3 ? 'text-warning' : 'text-success'}">
                            ${atrasado ?
                `${Math.abs(diasRestantes)} dias de atraso` :
                diasRestantes === 0 ? 'Vence hoje!' :
                    `${diasRestantes} ${diasRestantes === 1 ? 'dia restante' : 'dias restantes'}`
            }
                        </span>
                    </div>
                </div>

                ${emp.status !== 'pendente_devolucao' ? `
                    <div class="emprestimo-actions">
                        <button class="btn btn-warning" onclick="solicitarDevolucao(${emp.id})">
                            <i class="fas fa-undo"></i> Solicitar Devolução
                        </button>
                    </div>
                ` : `
                    <div class="alert alert-info" style="margin-top: 16px;">
                        <i class="fas fa-info-circle"></i>
                        Devolução solicitada em ${utils.formatDateTime(emp.dataSolicitacaoDevolucao)}. 
                        Aguardando aprovação do bibliotecário.
                    </div>
                `}
            </div>
        `;
    }).join('');
}

async function solicitarDevolucao(emprestimoId) {
    if (!confirm('Deseja solicitar a devolução deste livro?')) {
        return;
    }

    try {
        await api.put(API_CONFIG.ENDPOINTS.SOLICITAR_DEVOLUCAO(emprestimoId));
        alert('Devolução solicitada com sucesso! Aguarde a aprovação do bibliotecário.');
        loadMeusEmprestimos();
    } catch (error) {
        console.error('Erro ao solicitar devolução:', error);
        alert(error.message || 'Erro ao solicitar devolução');
    }
}

// ===== HISTÓRICO =====

async function loadHistorico() {
    try {
        utils.showLoading('historicoLoading');

        const response = await api.get(API_CONFIG.ENDPOINTS.HISTORICO);
        const rawLoans = response.historico || response.loans || response;
        const historico = rawLoans.map(loan => utils.normalizeLoan(loan));

        displayHistorico(historico);
        utils.hideLoading('historicoLoading');

    } catch (error) {
        console.error('Erro ao carregar histórico:', error);
        utils.hideLoading('historicoLoading');
        document.getElementById('historicoList').innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-circle"></i>
                <h3>Erro ao carregar histórico</h3>
                <p>${error.message}</p>
            </div>
        `;
    }
}

function displayHistorico(historico) {
    const container = document.getElementById('historicoList');

    if (!historico || historico.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-history"></i>
                <h3>Seu histórico está vazio</h3>
                <p>Você ainda não realizou nenhum empréstimo</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <table class="table">
            <thead>
                <tr>
                    <th>Livro</th>
                    <th>Autor</th>
                    <th>Data Empréstimo</th>
                    <th>Data Limite</th>
                    <th>Data Devolução</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                ${historico.map(emp => {
        let statusBadge = '';
        let statusText = '';

        if (emp.status === 'devolvido') {
            const atrasado = emp.dataDevolucao && new Date(emp.dataDevolucao) > new Date(emp.dataLimite);
            statusBadge = atrasado ? 'badge-warning' : 'badge-success';
            statusText = atrasado ? 'Devolvido com atraso' : 'Devolvido';
        } else if (emp.status === 'ativo') {
            statusBadge = 'badge-info';
            statusText = 'Ativo';
        } else if (emp.status === 'pendente_devolucao') {
            statusBadge = 'badge-warning';
            statusText = 'Pendente Devolução';
        } else {
            statusBadge = 'badge-secondary';
            statusText = emp.status;
        }

        return `
                        <tr>
                            <td><strong>${emp.livro?.titulo || emp.livroTitulo || '-'}</strong></td>
                            <td>${emp.livro?.autor || emp.livroAutor || '-'}</td>
                            <td>${utils.formatDate(emp.dataEmprestimo)}</td>
                            <td>${utils.formatDate(emp.dataLimite)}</td>
                            <td>${emp.dataDevolucao ? utils.formatDate(emp.dataDevolucao) : '-'}</td>
                            <td>
                                <span class="badge ${statusBadge}">
                                    ${statusText}
                                </span>
                            </td>
                        </tr>
                    `;
    }).join('')}
            </tbody>
        </table>
    `;
}
