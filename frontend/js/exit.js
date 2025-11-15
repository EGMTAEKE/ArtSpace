document.addEventListener('DOMContentLoaded', function() {

    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'landing.html';
        return;
    }
    
 
    document.getElementById('logoutBtn').addEventListener('click', function(e) {
        e.preventDefault();
        
        if (confirm('Вы уверены, что хотите выйти?')) {
          
            localStorage.removeItem('token');
            localStorage.removeItem('userId');
            localStorage.removeItem('username');
            
           
            window.location.href = 'landing.html';
        }
    });

    const username = localStorage.getItem('username');
    if (username) {
        console.log('Привет, ' + username + '!');
    }
});