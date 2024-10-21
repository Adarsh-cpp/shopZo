let currentRating = 0;

function rate(stars) {
    currentRating = stars;
    const starsElements = document.querySelectorAll('.star');

    starsElements.forEach((star, index) => {
        if (index < stars) {
            star.setAttribute("fill", "yellow");
            star.classList.remove('text-black'); 
            star.classList.add('text-yellow-500');
        } else {
            star.setAttribute("fill", "none");  
            star.classList.remove('text-yellow-500'); 
            star.classList.add('text-black'); 
        }
    });
}