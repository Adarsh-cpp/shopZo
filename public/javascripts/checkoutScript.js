
function handleRadioChange() {
    const divs = document.querySelectorAll('.absoluteDiv');
    divs.forEach(div => div.style.display = 'none');
    
    const selectedRadio = document.querySelector('input[name="payment"]:checked');
    
    if (selectedRadio) {
        const selectedDiv = document.getElementById(selectedRadio.value);
        selectedDiv.style.display = 'block';
    }
}

const radios = document.querySelectorAll('input[name="payment"]');
radios.forEach(radio => {
    radio.addEventListener('change', handleRadioChange);
});