const API_BASE_URL = 'http://localhost:5013/api';

class ArtSpaceAPI {
    static async handleResponse(response) {
        if (!response.ok) {
            if (response.status === 401) {
                Auth.logout();
                throw new Error('Session expired. Please login again.');
            }
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    }

    static getAuthHeaders() {
        return Auth.getAuthHeaders();
    }

    static async getArtworks(category = 'all') {
        try {
            const url = category === 'all' 
                ? `${API_BASE_URL}/artworks`
                : `${API_BASE_URL}/artworks/category/${category}`;
                
            console.log('Fetching:', url);
            const response = await fetch(url);
            return await this.handleResponse(response);
        } catch (error) {
            console.error('Ошибка загрузки работ:', error);
            return [];
        }
    }

    static async getUserArtworks(userId) {
        try {
            const response = await fetch(`${API_BASE_URL}/artworks/user/${userId}`);
            return await this.handleResponse(response);
        } catch (error) {
            console.error('Ошибка загрузки работ пользователя:', error);
            return [];
        }
    }

    static async createArtwork(artworkData) {
        try {
            console.log('Sending artwork data:', artworkData);
            const response = await fetch(`${API_BASE_URL}/artworks`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify(artworkData)
            });
            return await this.handleResponse(response);
        } catch (error) {
            console.error('Ошибка создания работы:', error);
            throw error;
        }
    }

    static async likeArtwork(artworkId, userId) {
        try {
            const response = await fetch(`${API_BASE_URL}/likes/artwork/${artworkId}/like/${userId}`, {
                method: 'POST',
                headers: this.getAuthHeaders()
            });
            return await this.handleResponse(response);
        }
        catch(error) {
            console.error('Ошибка не удалось поставить лайк на работу:', error);
            return null;
        }
    }

    static async unlikeArtwork(artworkId, userId) {
        try {
            const response = await fetch(`${API_BASE_URL}/likes/artwork/${artworkId}/unlike/${userId}`, {
                method: 'DELETE',
                headers: this.getAuthHeaders()
            });
            return await this.handleResponse(response);
        }
        catch(error) {
            console.error('Ошибка не удалось убрать лайк с работы:', error);
            return null;
        }
    }

    static async checkUserLike(artworkId, userId) {
        try {
            const response = await fetch(`${API_BASE_URL}/likes/artwork/${artworkId}/check/${userId}`, {
                method: 'GET',
                headers: this.getAuthHeaders()
            });
            return await this.handleResponse(response);
        }
        catch(error) {
            console.error('Ошибка ПЛР:', error);
            return false;
        }
    }
    static async deleteArtwork(artworkId) {
    try {
        const response = await fetch(`${API_BASE_URL}/artworks/${artworkId}`, {
            method: 'DELETE',
            headers: this.getAuthHeaders()
        });
    
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
    
        if (response.status === 204) {
            return { success: true };
        }
        
        return await this.handleResponse(response);
    } catch (error) {
        console.error('Ошибка удаления работы:', error);
        throw error;
    }
}
}