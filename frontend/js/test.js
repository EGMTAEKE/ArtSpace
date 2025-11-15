class APITester {
    static async testConnection() {
        try {
            console.log('🔍 Тестируем подключение к API...');
            
            const endpoints = [
                '/api/artworks',
                '/api/users', 
                '/api/likes/artwork/1/check/1'
            ];

            for (const endpoint of endpoints) {
                await this.testEndpoint(endpoint);
            }

        } catch (error) {
            console.error('❌ Общая ошибка тестирования:', error);
        }
    }

    static async testEndpoint(endpoint) {
        try {
            const response = await fetch(`https://localhost:7194${endpoint}`);
            console.log(`📊 ${endpoint}: ${response.status} ${response.statusText}`);
            
            if (response.ok) {
                const data = await response.json();
                console.log(`✅ Успех:`, data.length !== undefined ? `элементов: ${data.length}` : 'данные получены');
            } else {
                console.log(`❌ Ошибка: ${response.status}`);
            }
        } catch (error) {
            console.log(`❌ ${endpoint}: ${error.message}`);
        }
    }
}

// Запускаем тесты при загрузке
document.addEventListener('DOMContentLoaded', APITester.testConnection);