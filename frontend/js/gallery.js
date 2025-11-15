async function loadArtworks(category = 'all') {
    try {
        console.log('Загрузка работ...');
        
        const artworks = await ArtSpaceAPI.getArtworks(category);
        console.log('Получены работы:', artworks);
        
        const artworksWithLikes = await checkAllLikes(artworks);
        
        displayArtworks(artworksWithLikes);
        
    } catch (error) {
        console.error('Ошибка загрузки работ:', error);
        showFallbackArtworks();
    }
}

async function checkAllLikes(artworks) {
    const userId = localStorage.getItem('userId');
    
    if (!userId) {
        return artworks.map(artwork => ({
            ...artwork,
            isLiked: false
        }));
    }
    
    const artworksWithLikes = [];
    
    for (const artwork of artworks) {
        try {
            const isLiked = await ArtSpaceAPI.checkUserLike(artwork.artworkID, userId);
            artworksWithLikes.push({
                ...artwork,
                isLiked: isLiked
            });
        } catch (error) {
            console.error(`Ошибка проверки лайка для работы ${artwork.artworkID}:`, error);
            artworksWithLikes.push({
                ...artwork,
                isLiked: false
            });
        }
    }
    
    return artworksWithLikes;
}

function displayArtworks(artworks) {
    const artContainer = document.querySelector('.arting');
    artContainer.innerHTML = '';

    artworks.forEach(artwork => {
        const artBlock = document.createElement('div');
        artBlock.className = 'block';
        artBlock.dataset.category = artwork.category;
        
        const imageUrl = `http://localhost:5013/${artwork.imageURL}`;
        
        artBlock.innerHTML = `
            <img src="${imageUrl}" alt="${artwork.title}">
            <div class="arting-actions">
                <button class="like-btn ${artwork.isLiked ? 'active' : ''}" 
                        data-artwork-id="${artwork.artworkID}">
                    ${artwork.isLiked ? '♥' : '♡'}
                </button>
                <span class="likes-count">${artwork.likesCount}</span>
            </div>
            <div class="artwork-info">
                <h4>${artwork.title}</h4>
                <p>Автор: ${artwork.author?.username || 'Неизвестен'}</p>
            </div>
        `;
        
        artContainer.appendChild(artBlock);
    });

    setupLikeHandlers();
}

function setupLikeHandlers() {
    document.querySelectorAll('.like-btn').forEach(btn => {
        btn.addEventListener('click', async function() {
            const artworkId = this.dataset.artworkId;
            const userId = localStorage.getItem('userId');
            
            if (!userId) {
                alert('Пожалуйста, войдите в систему, чтобы ставить лайки');
                window.location.href = 'landing.html';
                return;
            }
            
            const isCurrentlyLiked = this.classList.contains('active');
            
            try {
                if (isCurrentlyLiked) {
                    await ArtSpaceAPI.unlikeArtwork(artworkId, userId);
                    this.textContent = '♡';
                    this.classList.remove('active');
                    
                    const likesCount = this.nextElementSibling;
                    likesCount.textContent = parseInt(likesCount.textContent) - 1;
                } else {
                    await ArtSpaceAPI.likeArtwork(artworkId, userId);
                    this.textContent = '♥';
                    this.classList.add('active');
                    
                    const likesCount = this.nextElementSibling;
                    likesCount.textContent = parseInt(likesCount.textContent) + 1;
                }
                
            } catch (error) {
                console.error('Ошибка лайка:', error);
                alert('Ошибка при изменении лайка');
            }
        });
    });
}

function showFallbackArtworks() {
    const artContainer = document.querySelector('.arting');
    artContainer.innerHTML = `
        <div class="block" data-category="painting">
            <img src="img/joel-ambass-UdrjX4VI8zU-unsplash.jpg" alt="">
            <div class="arting-actions">
                <button class="like-btn">♡</button>
                <span class="likes-count">2</span>
            </div>
        </div>
        <div class="block" data-category="photo">
            <img src="img/mathieu-bigard-eC9xhOsttJ8-unsplash.jpg" alt="">
            <div class="arting-actions">
                <button class="like-btn">♡</button>
                <span class="likes-count">24</span>
            </div>
        </div>
    `;
    
    setupLikeHandlers();
}

function setupFilterHandlers() {
    const filterButtons = document.querySelectorAll('.filter');
    
    filterButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            filterButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const category = this.dataset.category;
            loadArtworks(category);
        });
    });
}

document.addEventListener('DOMContentLoaded', function() {
    loadArtworks('all');
    setupFilterHandlers();
});