let currentRatings = {}; // Store ratings for each card

window.rate = function(stars, cardId) {
  currentRatings[cardId] = stars; // Store the rating for each card

  // Use the data attribute selector correctly
  const card = document.querySelector(`[data-card-id="${cardId}"]`);

  if (!card) {
    console.error(`Card with ID ${cardId} not found.`);
    return;
  }

  const starsElements = card.querySelectorAll('.star');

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
  
  // Optional: Update the display of current rating, if you want to show it
  console.log(`Rating for card ${cardId}: ${stars}`);
}
