document.addEventListener('DOMContentLoaded', function() {
    console.log(' Landing page loaded');
    
    if (Auth.isLoggedIn()) {
        console.log(' User already logged in, redirecting to index...');
        window.location.href = 'index.html';
        return;
    }

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            hideMessages();
            
            const username = document.getElementById('loginUsername').value;
            const password = document.getElementById('loginPassword').value;
            
            console.log(' Attempting login for:', username);
            
            const result = await Auth.login(username, password);
            
            if (result.success) {
                showSuccess('Вход выполнен успешно! Перенаправляем...');
                console.log(' Login successful, redirecting...');
                
                setTimeout(() => {
                    window.location.href = 'index.html'; 
                }, 1000);
            } else {
                showError(result.error || 'Ошибка входа');
                console.log(' Login failed:', result.error);
            }
        });
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            hideMessages();
            
            const username = document.getElementById('registerUsername').value;
            const email = document.getElementById('registerEmail').value;
            const password = document.getElementById('registerPassword').value;
            
            console.log(' Attempting registration for:', username);
            
            const result = await Auth.register(username, email, password);
            
            if (result.success) {
                showSuccess('Регистрация успешна! Вы автоматически вошли в систему.');
                console.log(' Registration successful, redirecting...');
                
                setTimeout(() => {
                    window.location.href = 'index.html'; 
                }, 1500);
            } else {
                showError(result.error || 'Ошибка регистрации');
                console.log(' Registration failed:', result.error);
            }
        });
    }

    function showError(message) {
        const errorEl = document.getElementById('errorMessage');
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.style.display = 'block';
            errorEl.style.background = '#fed7d7';
            errorEl.style.color = '#e53e3e';
            errorEl.style.padding = '12px';
            errorEl.style.borderRadius = '8px';
            errorEl.style.marginBottom = '15px';
        }
    }

    function showSuccess(message) {
        const successEl = document.getElementById('successMessage');
        if (successEl) {
            successEl.textContent = message;
            successEl.style.display = 'block';
            successEl.style.background = '#c6f6d5';
            successEl.style.color = '#38a169';
            successEl.style.padding = '12px';
            successEl.style.borderRadius = '8px';
            successEl.style.marginBottom = '15px';
        }
    }

    function hideMessages() {
        const errorEl = document.getElementById('errorMessage');
        const successEl = document.getElementById('successMessage');
        
        if (errorEl) errorEl.style.display = 'none';
        if (successEl) successEl.style.display = 'none';
    }
});