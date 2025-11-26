// Gerenciamento da página do Bibliotecário

let allBooks = [];
let currentBookId = null;

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    loadBooks();
    loadDevolucoesPendentes();
    loadEmprestimosAtivos();

    // Configura busca de livros com debounce
    const searchInput = document.getElementById('searchBooks');
    if (searchInput) {
        searchInput.addEventListener('input', utils.debounce(() => {
            filterBooks(searchInput.value);
        }, 300));
    }

    // Configura envio do formulário de livro
    const bookForm = document.getElementById('bookForm');
    if (bookForm) {
        bookForm.addEventListener('submit', handleBookSubmit);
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
    if (tabName === 'devolucoes') {
        loadDevolucoesPendentes();
    } else if (tabName === 'emprestimos') {
        loadEmprestimosAtivos();
    }
}

// ===== GERENCIAMENTO DE LIVROS =====

async function loadBooks() {
    try {
        utils.showLoading('booksLoading');

        const response = await api.get(API_CONFIG.ENDPOINTS.LIVROS);
        const rawBooks = response.livros || response.books || response;
        allBooks = rawBooks.map(book => utils.normalizeBook(book));

        displayBooks(allBooks);
        utils.hideLoading('booksLoading');

    } catch (error) {
        console.error('Erro ao carregar livros:', error);
        utils.hideLoading('booksLoading');
        document.getElementById('booksList').innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-circle"></i>
                <h3>Erro ao carregar livros</h3>
                <p>${error.message}</p>
            </div>
        `;
    }
}

function displayBooks(books) {
    const container = document.getElementById('booksList');

    if (!books || books.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-book"></i>
                <h3>Nenhum livro cadastrado</h3>
                <p>Clique em "Adicionar Livro" para começar</p>
            </div>
        `;
        return;
    }

    container.innerHTML = books.map(book => `
        <div class="book-card">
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
                <div class="book-info-item">
                    <i class="fas fa-barcode"></i>
                    <span>ISBN: ${book.isbn}</span>
                </div>
                <div class="book-info-item">
                    <i class="fas fa-tag"></i>
                    <span>${book.categoria || 'Sem categoria'}</span>
                </div>
                <div class="book-info-item">
                    <i class="fas fa-calendar"></i>
                    <span>${book.anoPublicacao || '-'}</span>
                </div>
                <div class="book-info-item">
                    <i class="fas fa-layer-group"></i>
                    <span>${book.quantidadeDisponivel}/${book.quantidadeTotal} disponíveis</span>
                </div>
            </div>

            <div class="book-card-footer">
                <button class="btn btn-primary" onclick="showEditBookModal(${book.id})">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn btn-danger" onclick="deleteBook(${book.id})">
                    <i class="fas fa-trash"></i> Excluir
                </button>
            </div>
        </div>
    `).join('');
}

function filterBooks(searchTerm) {
    if (!searchTerm) {
        displayBooks(allBooks);
        return;
    }

    const filtered = allBooks.filter(book =>
        book.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.autor.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.isbn.includes(searchTerm) ||
        (book.categoria && book.categoria.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    displayBooks(filtered);
}

// Modal de Adicionar/Editar Livro
function showAddBookModal() {
    currentBookId = null;
    document.getElementById('modalTitle').innerHTML = '<i class="fas fa-plus"></i> Adicionar Livro';
    document.getElementById('bookForm').reset();
    document.getElementById('bookModal').classList.add('active');
}

async function showEditBookModal(bookId) {
    try {
        currentBookId = bookId;
        const book = allBooks.find(b => b.id === bookId);

        if (!book) {
            alert('Livro não encontrado');
            return;
        }

        document.getElementById('modalTitle').innerHTML = '<i class="fas fa-edit"></i> Editar Livro';
        document.getElementById('bookId').value = book.id;
        document.getElementById('titulo').value = book.titulo;
        document.getElementById('autor').value = book.autor;
        document.getElementById('isbn').value = book.isbn;
        document.getElementById('editora').value = book.editora || '';
        document.getElementById('anoPublicacao').value = book.anoPublicacao || '';
        document.getElementById('categoria').value = book.categoria || '';
        document.getElementById('quantidadeTotal').value = book.quantidadeTotal;
        document.getElementById('localizacao').value = book.localizacao || '';
        document.getElementById('descricao').value = book.descricao || '';

        document.getElementById('bookModal').classList.add('active');
    } catch (error) {
        console.error('Erro ao carregar livro:', error);
        alert('Erro ao carregar dados do livro');
    }
}

function closeBookModal() {
    document.getElementById('bookModal').classList.remove('active');
    document.getElementById('bookForm').reset();
    currentBookId = null;
}

async function handleBookSubmit(e) {
    e.preventDefault();

    const bookData = {
        titulo: document.getElementById('titulo').value,
        autor: document.getElementById('autor').value,
        isbn: document.getElementById('isbn').value,
        editora: document.getElementById('editora').value,
        anoPublicacao: document.getElementById('anoPublicacao').value,
        categoria: document.getElementById('categoria').value,
        quantidadeTotal: parseInt(document.getElementById('quantidadeTotal').value),
        localizacao: document.getElementById('localizacao').value,
        descricao: document.getElementById('descricao').value
    };

    try {
        if (currentBookId) {
            // Atualizar livro existente
            await api.put(API_CONFIG.ENDPOINTS.LIVRO_BY_ID(currentBookId), bookData);
            alert('Livro atualizado com sucesso!');
        } else {
            // Criar novo livro
            await api.post(API_CONFIG.ENDPOINTS.LIVROS, bookData);
            alert('Livro cadastrado com sucesso!');
        }

        closeBookModal();
        loadBooks();
    } catch (error) {
        console.error('Erro ao salvar livro:', error);
        alert(error.message || 'Erro ao salvar livro');
    }
}

async function deleteBook(bookId) {
    if (!confirm('Tem certeza que deseja excluir este livro?')) {
        return;
    }

    try {
        await api.delete(API_CONFIG.ENDPOINTS.LIVRO_BY_ID(bookId));
        alert('Livro excluído com sucesso!');
        loadBooks();
    } catch (error) {
        console.error('Erro ao excluir livro:', error);
        alert(error.message || 'Erro ao excluir livro');
    }
}

// ===== DEVOLUÇÕES PENDENTES =====

async function loadDevolucoesPendentes() {
    try {
        utils.showLoading('devolucoesLoading');

        const response = await api.get(API_CONFIG.ENDPOINTS.EMPRESTIMOS);
        const rawLoans = response.emprestimos || response.loans || response;
        const emprestimos = rawLoans.map(loan => utils.normalizeLoan(loan));

        // Filtra apenas empréstimos com devolução pendente
        const devolucoes = emprestimos.filter(e => e.status === 'pending_return' || e.status === 'pendente_devolucao');

        displayDevolucoes(devolucoes);
        utils.hideLoading('devolucoesLoading');

    } catch (error) {
        console.error('Erro ao carregar devoluções:', error);
        utils.hideLoading('devolucoesLoading');
        document.getElementById('devolucoesList').innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-circle"></i>
                <h3>Erro ao carregar devoluções</h3>
                <p>${error.message}</p>
            </div>
        `;
    }
}

function displayDevolucoes(devolucoes) {
    const container = document.getElementById('devolucoesList');

    if (!devolucoes || devolucoes.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-check-circle"></i>
                <h3>Nenhuma devolução pendente</h3>
                <p>Todas as devoluções foram processadas</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <table class="table">
            <thead>
                <tr>
                    <th>Leitor</th>
                    <th>Livro</th>
                    <th>Data Empréstimo</th>
                    <th>Data Limite</th>
                    <th>Solicitado em</th>
                    <th>Status</th>
                    <th>Ações</th>
                </tr>
            </thead>
            <tbody>
                ${devolucoes.map(dev => `
                    <tr>
                        <td>${dev.leitor?.nome || dev.leitorNome || '-'}</td>
                        <td>${dev.livro?.titulo || dev.livroTitulo || '-'}</td>
                        <td>${utils.formatDate(dev.dataEmprestimo)}</td>
                        <td>${utils.formatDate(dev.dataLimite)}</td>
                        <td>${utils.formatDateTime(dev.dataSolicitacaoDevolucao)}</td>
                        <td>
                            <span class="badge ${utils.isAtrasado(dev.dataLimite) ? 'badge-danger' : 'badge-warning'}">
                                ${dev.status}
                            </span>
                        </td>
                        <td>
                            <div class="table-actions">
                                <button class="btn btn-success" onclick="aprovarDevolucao(${dev.id})">
                                    <i class="fas fa-check"></i> Aprovar
                                </button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

async function aprovarDevolucao(emprestimoId) {
    if (!confirm('Confirma a aprovação desta devolução?')) {
        return;
    }

    try {
        await api.put(API_CONFIG.ENDPOINTS.APROVAR_DEVOLUCAO(emprestimoId));
        alert('Devolução aprovada com sucesso!');
        loadDevolucoesPendentes();
        loadEmprestimosAtivos();
    } catch (error) {
        console.error('Erro ao aprovar devolução:', error);
        alert(error.message || 'Erro ao aprovar devolução');
    }
}

// ===== EMPRÉSTIMOS ATIVOS =====

async function loadEmprestimosAtivos() {
    try {
        utils.showLoading('emprestimosLoading');

        const response = await api.get(API_CONFIG.ENDPOINTS.EMPRESTIMOS);
        const rawLoans = response.emprestimos || response.loans || response;
        const emprestimos = rawLoans.map(loan => utils.normalizeLoan(loan));

        // Filtra apenas empréstimos ativos (não devolvidos)
        const ativos = emprestimos.filter(e =>
            e.status === 'active' || e.status === 'ativo' ||
            e.status === 'approved' || e.status === 'aprovado' ||
            e.status === 'pending_return' || e.status === 'pendente_devolucao'
        );

        displayEmprestimosAtivos(ativos);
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

function displayEmprestimosAtivos(emprestimos) {
    const container = document.getElementById('emprestimosList');

    if (!emprestimos || emprestimos.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-book-open"></i>
                <h3>Nenhum empréstimo ativo</h3>
                <p>Não há empréstimos ativos no momento</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <table class="table">
            <thead>
                <tr>
                    <th>Leitor</th>
                    <th>Livro</th>
                    <th>Data Empréstimo</th>
                    <th>Data Limite</th>
                    <th>Status</th>
                    <th>Dias Restantes</th>
                </tr>
            </thead>
            <tbody>
                ${emprestimos.map(emp => {
        const diasRestantes = utils.calcularDiasRestantes(emp.dataLimite);
        const atrasado = diasRestantes < 0;

        return `
                        <tr>
                            <td>${emp.leitor?.nome || emp.leitorNome || '-'}</td>
                            <td>${emp.livro?.titulo || emp.livroTitulo || '-'}</td>
                            <td>${utils.formatDate(emp.dataEmprestimo)}</td>
                            <td>${utils.formatDate(emp.dataLimite)}</td>
                            <td>
                                <span class="badge badge-${emp.status === 'pendente_devolucao' ? 'warning' : 'info'}">
                                    ${emp.status}
                                </span>
                            </td>
                            <td>
                                <span class="badge ${atrasado ? 'badge-danger' : diasRestantes <= 3 ? 'badge-warning' : 'badge-success'}">
                                    ${atrasado ? `${Math.abs(diasRestantes)} dias de atraso` : `${diasRestantes} dias`}
                                </span>
                            </td>
                        </tr>
                    `;
    }).join('')}
            </tbody>
        </table>
    `;
}
