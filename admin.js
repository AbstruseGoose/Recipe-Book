// Admin state
window.isAdmin = false;
let adminSecretClicks = 0;
let editingIndex = null;
window.uploadedImage = null;

// Title tap 5x = enter PIN
document.addEventListener("DOMContentLoaded", () => {
  const titleEl = document.getElementById("title");
  if (!titleEl) return;

  titleEl.addEventListener("click", () => {
    adminSecretClicks++;
    if (adminSecretClicks >= 5) {
      adminSecretClicks = 0;
      requestAdminPIN();
    }
  });
});

// CHANGE THIS PIN to whatever Alyssia wants
const ADMIN_PIN = "0423";

function requestAdminPIN() {
  const pin = prompt("Enter Admin PIN:");
  if (pin === ADMIN_PIN) {
    window.isAdmin = true;
    const fab = document.getElementById("fabAdd");
    if (fab) fab.style.display = "flex";
    alert("Admin Mode Activated");
  } else if (pin !== null) {
    alert("Incorrect PIN");
  }
}

// Open "Add" modal
function openAddRecipe() {
  editingIndex = null;
  window.uploadedImage = null;

  document.getElementById("adminModalTitle").textContent = "Add Recipe";

  document.getElementById("rName").value = "";
  document.getElementById("rCategory").value = "";
  document.getElementById("rIngredients").value = "";
  document.getElementById("rNotes").value = "";
  document.getElementById("rImage").value = "";

  document.getElementById("adminModal").style.display = "block";
}

// Open "Edit" modal for selected index
function openEditRecipe(index) {
  const key = "recipes_" + currentSeason;
  let seasonData = JSON.parse(localStorage.getItem(key) || "[]");

  const r = seasonData[index];
  if (!r) return;

  editingIndex = index;
  window.uploadedImage = null;

  document.getElementById("adminModalTitle").textContent = "Edit Recipe";

  document.getElementById("rName").value = r.name || "";
  document.getElementById("rCategory").value = r.category || "";
  document.getElementById("rIngredients").value = Array.isArray(r.ingredients)
    ? r.ingredients.join("\n")
    : "";
  document.getElementById("rNotes").value = r.notes || "";
  document.getElementById("rImage").value = "";

  document.getElementById("adminModal").style.display = "block";
}

// Handle photo upload -> base64 data URL
function handleImageUpload(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) {
    window.uploadedImage = null;
    return;
  }

  const reader = new FileReader();
  reader.onload = (event) => {
    window.uploadedImage = event.target.result; // base64 string
  };
  reader.readAsDataURL(file);
}

// Save (add or edit) recipe
function saveRecipe() {
  const name = document.getElementById("rName").value.trim();
  const category = document.getElementById("rCategory").value.trim();
  const ingredientsText = document
    .getElementById("rIngredients")
    .value.trim();
  const notes = document.getElementById("rNotes").value.trim();

  const ingredients = ingredientsText
    ? ingredientsText.split("\n").map((s) => s.trim()).filter((s) => s)
    : [];

  const key = "recipes_" + currentSeason;
  let seasonData = JSON.parse(localStorage.getItem(key) || "[]");

  // Preserve existing image if editing and no new image chosen
  const existingImage =
    editingIndex !== null && seasonData[editingIndex]
      ? seasonData[editingIndex].image
      : null;

  const recipe = {
    name,
    category,
    ingredients,
    notes,
    image: window.uploadedImage || existingImage || null
  };

  if (editingIndex !== null) {
    seasonData[editingIndex] = recipe;
  } else {
    seasonData.push(recipe);
  }

  localStorage.setItem(key, JSON.stringify(seasonData));

  window.uploadedImage = null;
  editingIndex = null;

  document.getElementById("adminModal").style.display = "none";

  // Re-render
  loadSeason(currentSeason);
}

// Delete recipe (if editing)
function deleteRecipe() {
  if (editingIndex === null) {
    // nothing to delete if we're adding
    closeAdmin();
    return;
  }

  if (!confirm("Delete this recipe? This cannot be undone.")) {
    return;
  }

  const key = "recipes_" + currentSeason;
  let seasonData = JSON.parse(localStorage.getItem(key) || "[]");

  if (seasonData[editingIndex]) {
    seasonData.splice(editingIndex, 1);
    localStorage.setItem(key, JSON.stringify(seasonData));
  }

  editingIndex = null;
  window.uploadedImage = null;

  document.getElementById("adminModal").style.display = "none";
  loadSeason(currentSeason);
}

// Close modal without saving
function closeAdmin() {
  document.getElementById("adminModal").style.display = "none";
  editingIndex = null;
  window.uploadedImage = null;
}
