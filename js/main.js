
const homeScreen = document.getElementById("home-screen");
const povScreen = document.getElementById("pov-screen");

const startButton = document.getElementById("start-button");
const backButton = document.getElementById("back-button");

function showScreen(screen) {
  document.querySelectorAll(".screen").forEach((element) => {
    element.classList.remove("active");
  });

  screen.classList.add("active");
}

startButton.addEventListener("click", () => {
  showScreen(povScreen);
});

backButton.addEventListener("click", () => {
  showScreen(homeScreen);
});

document.querySelectorAll(".character-card").forEach((card) => {
  card.addEventListener("click", () => {
    const pov = card.dataset.pov;

    localStorage.setItem("nyr_selected_pov", pov);

    window.location.href = `game.html?pov=${pov}`;
  });
});
