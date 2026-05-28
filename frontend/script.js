const apiRoot = "/api";
const recipeList = document.getElementById("recipe-list");
const form = document.getElementById("recipe-form");
const message = document.getElementById("message");
const clearListButton = document.getElementById("clear-list-button");
const showSavedButton = document.getElementById("show-saved-button");
const cancelEditButton = document.getElementById("cancel-edit-button");
const submitButton = form.querySelector("button[type='submit']");

let currentRecipes = [];
let editingId = null;

function renderRecipes(recipes) {
  currentRecipes = recipes;
  if (!recipes.length) {
    recipeList.innerHTML = "<p>No saved recipes exist yet.</p>";
    return;
  }

  recipeList.innerHTML = recipes
    .map(
      (recipe) => `
        <article class="recipe-item">
          <div class="recipe-header">
            <div>
              <h3>${recipe.name}</h3>
              <span class="recipe-meta">${recipe.category} · ${new Date(recipe.created_at).toLocaleDateString()}</span>
            </div>
            <div class="recipe-actions">
              <button type="button" class="action-button" data-action="edit" data-id="${recipe.id}">Edit</button>
              <button type="button" class="action-button delete-button" data-action="delete" data-id="${recipe.id}">Delete</button>
            </div>
          </div>
          <div class="recipe-body">
            <p><strong>Ingredients:</strong><br>${recipe.ingredients.replace(/\n/g, "<br>")}</p>
            <p><strong>Instructions:</strong><br>${recipe.instructions.replace(/\n/g, "<br>")}</p>
          </div>
        </article>
      `,
    )
    .join("");
}

async function loadRecipes() {
  recipeList.textContent = "Loading recipes...";
  try {
    const response = await fetch(`${apiRoot}/recipes`);
    if (!response.ok) throw new Error("Unable to fetch recipes");
    const recipes = await response.json();
    renderRecipes(recipes);
  } catch (error) {
    recipeList.innerHTML =
      '<p class="message error">Could not load recipes. Check server connection.</p>';
    console.error(error);
  }
}

function resetEditState() {
  editingId = null;
  submitButton.textContent = "Save Recipe";
  cancelEditButton.classList.add("hidden");
}

function populateForm(recipe) {
  form.name.value = recipe.name;
  form.category.value = recipe.category;
  form.ingredients.value = recipe.ingredients;
  form.instructions.value = recipe.instructions;
  editingId = recipe.id;
  submitButton.textContent = "Update Recipe";
  cancelEditButton.classList.remove("hidden");
}

clearListButton.addEventListener("click", () => {
  recipeList.innerHTML = "<p>No recipes are displayed.</p>";
  resetEditState();
});

showSavedButton.addEventListener("click", () => {
  loadRecipes();
});

recipeList.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const action = button.dataset.action;
  const recipeId = button.dataset.id;

  if (action === "edit") {
    const recipe = currentRecipes.find((item) => String(item.id) === recipeId);
    if (recipe) {
      populateForm(recipe);
      message.textContent =
        "Editing recipe. Update the fields and click Update Recipe.";
      message.className = "message";
    }
  }

  if (action === "delete") {
    if (!confirm("Delete this recipe permanently from the database?")) return;
    recipeList.innerHTML = '<p class="message">Deleting recipe...</p>';
    try {
      const response = await fetch(`${apiRoot}/recipes/${recipeId}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Delete failed");
      message.textContent = "Recipe deleted successfully.";
      message.className = "message success";
      loadRecipes();
    } catch (error) {
      message.textContent = error.message;
      message.className = "message error";
      console.error(error);
    }
  }
});

cancelEditButton.addEventListener("click", () => {
  form.reset();
  resetEditState();
  message.textContent = "Edit cancelled.";
  message.className = "message";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = {
    name: form.name.value,
    category: form.category.value,
    ingredients: form.ingredients.value,
    instructions: form.instructions.value,
  };

  recipeList.innerHTML =
    '<p class="message">Saving recipe and refreshing list...</p>';

  const isEditing = Boolean(editingId);
  const endpoint = isEditing
    ? `${apiRoot}/recipes/${editingId}`
    : `${apiRoot}/recipes`;
  const method = isEditing ? "PUT" : "POST";

  try {
    const response = await fetch(endpoint, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Save failed");

    const verb = isEditing ? "updated" : "saved";
    message.textContent = `Recipe ${verb} successfully!`;
    message.className = "message success";
    form.reset();
    resetEditState();
    recipeList.innerHTML = `
      <article class="recipe-item">
        <div class="recipe-header">
          <div>
            <h3>${result.name}</h3>
            <span class="recipe-meta">${result.category} · ${new Date(result.created_at).toLocaleDateString()}</span>
          </div>
        </div>
        <div class="recipe-body">
          <p><strong>Ingredients:</strong><br>${result.ingredients.replace(/\n/g, "<br>")}</p>
          <p><strong>Instructions:</strong><br>${result.instructions.replace(/\n/g, "<br>")}</p>
        </div>
      </article>
      <p class="message">This shows the saved recipe. Click Show Saved Recipes to load earlier saved recipes from the database.</p>
    `;
  } catch (error) {
    message.textContent = error.message;
    message.className = "message error";
    console.error(error);
  }
});
