// Seasons and current state
const seasons = ["spring", "summer", "fall", "winter"];
let currentSeason = "spring";

// Simple labels
const seasonPretty = {
  spring: "🌱 Spring Specials",
  summer: "☀️ Summer Specials",
  fall: "🍁 Fall Specials",
  winter: "❄️ Winter Specials"
};

// Swipe detection
let touchStartX = 0;

document.addEventListener("touchstart", (e) => {
  if (!e.touches || e.touches.length === 0) return;
  touchStartX = e.touches[0].clientX;
});

document.addEventListener("touchend", (e) => {
  if (!e.changedTouches || e.changedTouches.length === 0) return;
  const deltaX = e.changedTouches[0].clientX - touchStartX;

  // Swipe thresholds
  if (deltaX < -80) nextSeason();
  if (deltaX > 80) previousSeason();
});

function nextSeason() {
  let index = seasons.indexOf(currentSeason);
  index = (index + 1) % seasons.length;
  loadSeason(seasons[index]);
}

function previousSeason() {
  let index = seasons.indexOf(currentSeason);
  index = (index - 1 + seasons.length) % seasons.length;
  loadSeason(seasons[index]);
}

// Update tabs highlight + label
function updateSeasonUI() {
  const label = document.getElementById("seasonLabel");
  if (label) {
    label.textContent = seasonPretty[currentSeason] || "";
  }

  const tabs = document.querySelectorAll(".tab");
  tabs.forEach((btn) => {
    const season = btn.dataset.season;
    btn.classList.toggle("active", season === currentSeason);
  });
}

// Load recipes for a season
async function loadSeason(season) {
  currentSeason = season;
  updateSeasonUI();

  const list = document.getElementById("recipeList");
  list.innerHTML = "<p>Loading...</p>";

  // First check localStorage (admin edits live here)
  const key = "recipes_" + season;
  let stored = localStorage.getItem(key);
  let recipes;

  if (stored) {
    try {
      recipes = JSON.parse(stored);
    } catch {
      recipes = [];
    }
  } else {
    // Load from seasons/*.json first time
    try {
      const response = await fetch(`seasons/${season}.json`);
      recipes = await response.json();
      localStorage.setItem(key, JSON.stringify(recipes));
    } catch (err) {
      console.error("Error loading JSON for season", season, err);
      recipes = [];
    }
  }

  renderRecipes(recipes);
}

// Render cards into the list
function renderRecipes(recipes) {
  const list = document.getElementById("recipeList");
  list.innerHTML = "";

  if (!recipes || recipes.length === 0) {
    list.innerHTML = "<p>No recipes yet. (Admin can add some!)</p>";
    return;
  }

  recipes.forEach((r, index) => {
    const div = document.createElement("div");
    div.className = "recipeCard";
    div.dataset.index = index.toString();

    const ingredientsHtml = Array.isArray(r.ingredients)
      ? r.ingredients.join("<br>")
      : "";

    div.innerHTML = `
      <h2>${r.name || "Unnamed Drink"}</h2>
      <p><strong>${r.category || ""}</strong></p>
      <p>${ingredientsHtml}</p>
      <p><em>${r.notes || ""}</em></p>
      ${r.image ? `<img src="${r.image}" class="drinkImage" />` : ""}
    `;

    // In admin mode, tapping opens edit
    div.addEventListener("click", () => {
      if (window.isAdmin) {
        openEditRecipe(index);
      }
    });

    list.appendChild(div);
  });
}

// Initial load
document.addEventListener("DOMContentLoaded", () => {
  loadSeason(currentSeason);
});
