document.addEventListener('DOMContentLoaded', function() {
    const uploadForm = document.getElementById('uploadForm');
    const fileInput = document.getElementById('artworkImage');
    const filePreview = document.getElementById('filePreview');

    if (!localStorage.getItem('token')) {
        alert('Пожалуйста, войдите в систему для загрузки работ');
        window.location.href = 'landing.html';
        return;
    }

    function fileToDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    fileInput.addEventListener('change', async function(e) {
        const file = e.target.files[0];
        
        if (file) {
            if (file.size > 10 * 1024 * 1024) {
                alert('Файл слишком большой! Максимальный размер 10MB');
                fileInput.value = '';
                return;
            }

            const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
            if (!validTypes.includes(file.type)) {
                alert('Пожалуйста, выберите файл изображения (JPG, PNG, GIF, WEBP)');
                fileInput.value = '';
                return;
            }

            try {
                const dataURL = await fileToDataURL(file);
                filePreview.innerHTML = `
                    <img src="${dataURL}" style="max-width: 200px; max-height: 200px; border-radius: 8px; object-fit: cover;">
                    <div style="margin-top: 10px; font-size: 14px; text-align: center;">
                        <strong>${file.name}</strong><br>
                        Размер: ${(file.size / 1024 / 1024).toFixed(2)} MB<br>
                        Тип: ${file.type}
                    </div>
                `;
            } catch (error) {
                console.error('Ошибка при создании превью:', error);
                filePreview.innerHTML = `
                    <div style="color: #666; text-align: center;">
                        <strong>${file.name}</strong><br>
                        (Превью недоступно)
                    </div>
                `;
            }
        } else {
            filePreview.innerHTML = '<span style="color: #666;">Файл не выбран</span>';
        }
    });

    uploadForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const file = fileInput.files[0];
        
        if (!file) {
            alert('Пожалуйста, выберите файл изображения');
            return;
        }

        const title = document.getElementById('artworkTitle').value.trim();
        const category = document.getElementById('artworkCategory').value;
        const description = document.getElementById('artworkDescription').value.trim();
        
        
        const userId = localStorage.getItem('userId');

        if (!title || !category) {
            alert('Пожалуйста, заполните все обязательные поля (отмечены *)');
            return;
        }

        if (!userId) {
            alert('Ошибка авторизации. Пожалуйста, войдите заново.');
            window.location.href = 'landing.html';
            return;
        }

        console.log('=== НАЧАЛО ЗАГРУЗКИ ===');
        console.log('Файл:', file.name, file.size, file.type);

        const submitBtn = uploadForm.querySelector('.submit-btn');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Загрузка...';
        submitBtn.disabled = true;

        try { 
            console.log('Загружаем файл на сервер...');
            
            const fileFormData = new FormData();
            fileFormData.append('file', file);

            const uploadResponse = await fetch('http://localhost:5013/api/upload', {
                method: 'POST',
                body: fileFormData
            });

            console.log('Статус загрузки файла:', uploadResponse.status);

            if (!uploadResponse.ok) {
                const errorText = await uploadResponse.text();
                throw new Error(`Ошибка загрузки файла: ${uploadResponse.status} - ${errorText}`);
            }

            const uploadResult = await uploadResponse.json();
            console.log('Файл загружен успешно:', uploadResult);

            console.log('Создаем запись в базе данных...');
            
            const artworkData = {
                title: title,
                authorID: parseInt(userId), 
                category: category,
                description: description,
                imageURL: uploadResult.filePath, 
                isPublic: true
            };

            console.log('Данные для создания работы:', artworkData);

            const createResult = await ArtSpaceAPI.createArtwork(artworkData);
            
            if (createResult) {
                console.log('Работа создана успешно:', createResult);
                alert('Работа успешно загружена!');

                uploadForm.reset();
                filePreview.innerHTML = '<span style="color: #666;">Файл не выбран</span>';

                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            } else {
                throw new Error('Не удалось создать работу в базе данных');
            }
            
        } catch (error) {
            console.error('Ошибка при загрузке работы:', error);

            let errorMessage = 'Произошла ошибка при загрузке работы. ';
            
            if (error.message.includes('Failed to fetch')) {
                errorMessage += 'Сервер недоступен. Убедитесь, что бэкенд запущен.';
            } else if (error.message.includes('404')) {
                errorMessage += 'Страница не найдена. Проверьте URL API.';
            } else if (error.message.includes('500')) {
                errorMessage += 'Ошибка на сервере. Проверьте логи бэкенда.';
            } else {
                errorMessage += error.message;
            }
            
            alert(errorMessage);
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            console.log('=== ЗАВЕРШЕНИЕ ПРОЦЕССА ===');
        }
    });

    uploadForm.addEventListener('reset', function() {
        filePreview.innerHTML = '<span style="color: #666;">Файл не выбран</span>';
        console.log('Форма очищена');
    });

    console.log(' Проверяем подключение к API...');
    fetch('http://localhost:5013/api/artworks')
        .then(response => {
            console.log('API статус:', response.status);
            if (response.ok) {
                console.log('API доступен');
            } else {
                console.warn('API отвечает с ошибкой:', response.status);
            }
        })
        .catch(error => {
            console.error('API недоступен:', error);
        });
});