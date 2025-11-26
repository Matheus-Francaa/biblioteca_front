// Gerenciamento do formulário de cadastro

document.addEventListener('DOMContentLoaded', () => {
    const cadastroForm = document.getElementById('cadastroForm');

    cadastroForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const nome = document.getElementById('nome').value;
        const email = document.getElementById('email').value;
        const telefone = document.getElementById('telefone').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const userType = document.getElementById('userType').value;

        // Validações
        if (!nome || !email || !password || !confirmPassword || !userType) {
            utils.showAlert('cadastroError', 'Por favor, preencha todos os campos obrigatórios.', 'error');
            return;
        }

        if (password !== confirmPassword) {
            utils.showAlert('cadastroError', 'As senhas não coincidem.', 'error');
            return;
        }

        if (password.length < 6) {
            utils.showAlert('cadastroError', 'A senha deve ter no mínimo 6 caracteres.', 'error');
            return;
        }

        // Desabilita o botão de submit
        const submitBtn = cadastroForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Cadastrando...';

        try {
            // Faz requisição de cadastro para a API
            // O back-end espera campos em português: nome, email, senha, tipo
            const payload = {
                nome: nome,
                email: email,
                senha: password,
                tipo: userType
            };

            // Adiciona telefone se foi preenchido
            if (telefone) {
                payload.telefone = telefone;
            }

            console.log('Enviando cadastro:', payload);

            const response = await api.post(API_CONFIG.ENDPOINTS.CADASTRO, payload);

            // Mostra mensagem de sucesso
            utils.hideAlert('cadastroError');
            utils.showAlert('cadastroSuccess', 'Cadastro realizado com sucesso! Redirecionando para login...', 'success');

            // Limpa o formulário
            cadastroForm.reset();

            // Redireciona para página de login após 2 segundos
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);

        } catch (error) {
            console.error('Erro no cadastro:', error);

            // Extrai a mensagem de erro mais específica
            let errorMessage = 'Erro ao realizar cadastro. Tente novamente.';

            if (error.message) {
                errorMessage = error.message;
            }

            // Se a mensagem contém informações técnicas, torna mais amigável
            if (errorMessage.includes('500')) {
                errorMessage = 'Erro no servidor. Verifique se o back-end está rodando corretamente.';
            } else if (errorMessage.includes('404')) {
                errorMessage = 'Endpoint não encontrado. Verifique a configuração do back-end.';
            } else if (errorMessage.includes('duplicate') || errorMessage.includes('já existe')) {
                errorMessage = 'Este email já está cadastrado.';
            }

            utils.showAlert('cadastroError', errorMessage, 'error');

            // Reabilita o botão
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-user-plus"></i> Cadastrar';
        }
    });

    // Limpa mensagens de erro quando o usuário começa a digitar
    ['nome', 'email', 'password', 'confirmPassword', 'userType'].forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', () => {
                utils.hideAlert('cadastroError');
            });
        }
    });

    // Validação em tempo real de confirmação de senha
    document.getElementById('confirmPassword').addEventListener('input', (e) => {
        const password = document.getElementById('password').value;
        const confirmPassword = e.target.value;

        if (confirmPassword && password !== confirmPassword) {
            e.target.setCustomValidity('As senhas não coincidem');
        } else {
            e.target.setCustomValidity('');
        }
    });
});
