document.addEventListener('DOMContentLoaded',function(){
    const header = document.querySelector('.header');
   const burgers = document.querySelector('.burger-menu')
    burgers.addEventListener('click',function(event){
        event.stopPropagation();
       
        header.classList.toggle('open');
    })
})