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
            const response = await api.post(API_CONFIG.ENDPOINTS.LOGIN, {
                email,
                senha: password,
                tipo: userType
            });

            // Salva token e informações do usuário
            auth.saveLogin(response.token, response.user);

            // Redireciona para a página apropriada
            if (userType === 'bibliotecario') {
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
