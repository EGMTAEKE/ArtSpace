class ProfileManager {
    static init() {
        this.checkAuth();
        this.setupEventListeners();
        this.loadProfileData();
    }

    static checkAuth() {
        if (!localStorage.getItem('token')) {
            alert('Пожалуйста, войдите в систему');
            window.location.href = 'landing.html';
            return false;
        }
        return true;
    }

    static setupEventListeners() {
        const username = localStorage.getItem('username');
        if (username) {
            document.getElementById('userWelcome').textContent = username;
        }

        document.getElementById('logoutBtn').addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Вы уверены, что хотите выйти?')) {
                localStorage.removeItem('token');
                localStorage.removeItem('userId');
                localStorage.removeItem('username');
                window.location.href = 'landing.html';
            }
        });

        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                
                const tabName = this.dataset.tab;
                document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
                document.getElementById(tabName).classList.add('active');
            });
        });
    }

    static async loadProfileData() {
        const userId = localStorage.getItem('userId');
        if (!userId) return;

        try {
            console.log('Загрузка данных профиля...');
            
            const myWorks = await ArtSpaceAPI.getUserArtworks(userId);
            this.displayMyWorks(myWorks);

            const likedResponse = await fetch(`http://localhost:5013/api/likes/user/${userId}`);
            if (!likedResponse.ok) throw new Error('Ошибка загрузки лайков');
            const likedData = await likedResponse.json();
            this.displayLikedWorks(likedData);

        } catch (error) {
            console.error('Ошибка загрузки профиля:', error);
            this.showError('Ошибка загрузки данных профиля');
        }
    }

    static displayMyWorks(artworks) {
        const container = document.getElementById('my-works-container');
        
        if (!artworks || artworks.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <p>У вас пока нет работ</p>
                    <p><a href="create.html" style="color: #4299E1;">Загрузите первую работу</a></p>
                </div>
            `;
            return;
        }

        container.innerHTML = '';
        artworks.forEach(artwork => {
            const artBlock = document.createElement('div');
            artBlock.className = 'block';
            artBlock.innerHTML = `
                <img src="http://localhost:5013/${artwork.imageURL}" alt="${artwork.title}" 
                     onerror="this.src='img/placeholder.jpg'">
                <button class="delete-btn" data-artwork-id="${artwork.artworkID}">×</button>
                <div class="artwork-title">${artwork.title}</div>
            `;
            container.appendChild(artBlock);
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const artworkId = e.target.dataset.artworkId;
                if (confirm('Удалить эту работу?')) {
                    await this.deleteArtwork(artworkId);
                }
            });
        });
    }

    static displayLikedWorks(likes) {
        const container = document.getElementById('liked-works-container');
        
        if (!likes || likes.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>У вас пока нет понравившихся работ</p></div>';
            return;
        }

        container.innerHTML = '';
        likes.forEach(like => {
            if (like.artwork) {
                const artBlock = document.createElement('div');
                artBlock.className = 'block';
                artBlock.innerHTML = `
                    <img src="http://localhost:5013/${like.artwork.imageURL}" alt="${like.artwork.title}"
                         onerror="this.src='img/placeholder.jpg'">
                    <div class="artwork-title">${like.artwork.title}</div>
                `;
                container.appendChild(artBlock);
            }
        });
    }

    static async deleteArtwork(artworkId) {
        try {
            console.log('Удаление работы:', artworkId);
            
            const result = await ArtSpaceAPI.deleteArtwork(artworkId);
            
            if (result) {
                this.showSuccess('Работа удалена');
                this.loadProfileData();
            } else {
                throw new Error('Не удалось удалить работу');
            }
        } catch (error) {
            console.error('Ошибка удаления:', error);
            this.showError('Ошибка при удалении работы: ' + error.message);
        }
    }

    static showError(message) {
        alert( message);
    }

    static showSuccess(message) {
        alert(message);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    ProfileManager.init();
});