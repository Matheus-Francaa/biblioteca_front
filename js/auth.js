// Gerenciamento de autenticação e sessão

const auth = {
    // Verifica se o usuário está autenticado
    isAuthenticated() {
        return localStorage.getItem('token') !== null;
    },

    // Obtém informações do usuário logado
    getUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    },

    // Obtém o tipo de usuário (bibliotecario ou leitor)
    getUserType() {
        const user = this.getUser();
        if (!user) return null;

        // Normaliza o tipo de usuário (suporta 'tipo' ou 'role')
        let userType = user.tipo || user.role;

        // Converte tipos em inglês para português
        if (userType === 'librarian') {
            userType = 'bibliotecario';
        } else if (userType === 'reader') {
            userType = 'leitor';
        }

        return userType;
    },

    // Salva informações de login
    saveLogin(token, user) {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
    },

    // Remove informações de login
    clearLogin() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },

    // Verifica se o usuário tem permissão para a página
    checkPageAccess(requiredType) {
        if (!this.isAuthenticated()) {
            window.location.href = 'index.html';
            return false;
        }

        const userType = this.getUserType();
        if (requiredType && userType !== requiredType) {
            // Redireciona para a página correta
            if (userType === 'bibliotecario') {
                window.location.href = 'bibliotecario.html';
            } else {
                window.location.href = 'leitor.html';
            }
            return false;
        }

        return true;
    },

    // Atualiza o nome do usuário na interface
    updateUserName() {
        const user = this.getUser();
        const userNameElement = document.getElementById('userName');
        if (user && userNameElement) {
            userNameElement.textContent = user.nome || user.name || user.email;
        }
    }
};

// Função de logout (disponível globalmente)
function logout() {
    if (confirm('Deseja realmente sair?')) {
        auth.clearLogin();
        window.location.href = 'index.html';
    }
}

// ========== MODO NAVEGAÇÃO LIVRE (SEM AUTENTICAÇÃO) ==========
// DESCOMENTE O BLOCO ABAIXO PARA ATIVAR A VERIFICAÇÃO DE AUTENTICAÇÃO

/*
// Verifica autenticação ao carregar páginas protegidas
document.addEventListener('DOMContentLoaded', () => {
    const currentPage = window.location.pathname.split('/').pop();

    // Páginas públicas que não requerem autenticação
    const publicPages = ['index.html', 'cadastro.html', ''];

    if (!publicPages.includes(currentPage)) {
        // Determina o tipo de usuário requerido baseado na página
        let requiredType = null;
        if (currentPage === 'bibliotecario.html') {
            requiredType = 'bibliotecario';
        } else if (currentPage === 'leitor.html') {
            requiredType = 'leitor';
        }

        if (auth.checkPageAccess(requiredType)) {
            auth.updateUserName();
        }
    } else if (auth.isAuthenticated() && currentPage !== 'cadastro.html') {
        // Se está na página de login mas já está autenticado, redireciona
        const userType = auth.getUserType();
        if (userType === 'bibliotecario') {
            window.location.href = 'bibliotecario.html';
        } else {
            window.location.href = 'leitor.html';
        }
    }
});
*/

// MODO NAVEGAÇÃO LIVRE ATIVO - Você pode acessar qualquer página sem login
document.addEventListener('DOMContentLoaded', () => {
    // Atualiza o nome do usuário se existir, senão usa um padrão
    const userNameElement = document.getElementById('userName');
    if (userNameElement) {
        const user = auth.getUser();
        if (user) {
            userNameElement.textContent = user.nome || user.email;
        } else {
            // Define nome padrão baseado na página atual
            const currentPage = window.location.pathname.split('/').pop();
            if (currentPage === 'bibliotecario.html') {
                userNameElement.textContent = 'Bibliotecário (Teste)';
            } else if (currentPage === 'leitor.html') {
                userNameElement.textContent = 'Leitor (Teste)';
            }
        }
    }
});
