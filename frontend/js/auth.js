class Auth {
    static async login(username, password) {
        try {
            console.log('Attempting login...');
            const response = await fetch('http://localhost:5013/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, password })
            });

            if (response.ok) {
                const data = await response.json();
                
                localStorage.setItem('token', data.token);
                localStorage.setItem('userId', data.userId);
                localStorage.setItem('username', data.username);
                
                console.log('Login successful:', data.username);
                return { success: true, data };
            } else {
                const error = await response.text();
                console.log('Login failed:', error);
                return { success: false, error };
            }
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, error: 'Network error' };
        }
    }

    static async register(username, email, password) {
        try {
            console.log('Attempting registration...');
            const response = await fetch('http://localhost:5013/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, email, password })
            });

            if (response.ok) {
                const data = await response.json();
                
                localStorage.setItem('token', data.token);
                localStorage.setItem('userId', data.userId);
                localStorage.setItem('username', data.username);
                
                console.log('Registration successful:', data.username);
                return { success: true, data };
            } else {
                const error = await response.text();
                console.log('Registration failed:', error);
                return { success: false, error };
            }
        } catch (error) {
            console.error('Registration error:', error);
            return { success: false, error: 'Network error' };
        }
    }

    static logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        localStorage.removeItem('username');
        console.log(' User logged out');
        window.location.href = 'index.html';
    }

    static isLoggedIn() {
        return !!localStorage.getItem('token');
    }

    static getCurrentUser() {
        return {
            userId: localStorage.getItem('userId'),
            username: localStorage.getItem('username'),
            token: localStorage.getItem('token')
        };
    }

    static getAuthHeaders() {
        const token = localStorage.getItem('token');
        return token ? { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        } : { 'Content-Type': 'application/json' };
    }
}