const number = document.getElementById("number");
let counter = 0;

// Show the value and set its colour
function updateCounter() {
    number.textContent = counter;
    number.classList.toggle("positive", counter > 0);
    number.classList.toggle("negative", counter < 0);
}

document.getElementById("increment").addEventListener("click", function () {
    counter++;
    updateCounter();
});

document.getElementById("decrement").addEventListener("click", function () {
    counter--;
    updateCounter();
});

document.getElementById("reset").addEventListener("click", function () {
    counter = 0;
    updateCounter();
});
