// Gerenciamento do formulário de login

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');

    // Mostra alerta se estiver em modo desenvolvimento
    if (API_CONFIG.DEV_MODE) {
        const devAlert = document.getElementById('devModeAlert');
        if (devAlert) {
            devAlert.style.display = 'flex';
        }
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const userType = document.getElementById('userType').value;

        // Validações básicas
        if (!email || !password || !userType) {
            utils.showAlert('loginError', 'Por favor, preencha todos os campos.', 'error');
            return;
        }

        // Desabilita o botão de submit
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Entrando...';

        try {
            // Faz requisição de login para a API
            // O back-end espera: email, senha, tipo
            const payload = {
                email: email,
                senha: password,
                tipo: userType
            };

            console.log('Enviando login:', { email, tipo: userType });

            const response = await api.post(API_CONFIG.ENDPOINTS.LOGIN, payload);

            console.log('Resposta do login:', response);

            // Normaliza o response do usuário
            const user = response.user || response.usuario;
            const token = response.token || response.accessToken;

            if (!token || !user) {
                throw new Error('Resposta inválida do servidor');
            }

            // Normaliza o tipo de usuário
            if (user.role && !user.tipo) {
                user.tipo = user.role === 'librarian' ? 'bibliotecario' : 'leitor';
            }
            if (user.name && !user.nome) {
                user.nome = user.name;
            }

            // Salva token e informações do usuário
            auth.saveLogin(token, user);

            // Redireciona para a página apropriada
            const finalUserType = user.tipo || user.role;
            if (finalUserType === 'bibliotecario' || finalUserType === 'librarian') {
                window.location.href = 'bibliotecario.html';
            } else {
                window.location.href = 'leitor.html';
            }

        } catch (error) {
            console.error('Erro no login:', error);
            utils.showAlert('loginError', error.message || 'Erro ao fazer login. Verifique suas credenciais.', 'error');

            // Reabilita o botão
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Entrar';
        }
    });

    // Limpa mensagens de erro quando o usuário começa a digitar
    ['email', 'password', 'userType'].forEach(fieldId => {
        document.getElementById(fieldId).addEventListener('input', () => {
            utils.hideAlert('loginError');
        });
    });
});
