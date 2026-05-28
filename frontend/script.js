const apiRoot = "/api";
const recipeList = document.getElementById("recipe-list");
const form = document.getElementById("recipe-form");
const message = document.getElementById("message");
const clearListButton = document.getElementById("clear-list-button");
const showSavedButton = document.getElementById("show-saved-button");

function renderRecipes(recipes) {
  if (!recipes.length) {
    recipeList.innerHTML = "<p>No saved recipes exist yet.</p>";
    return;
  }

  recipeList.innerHTML = recipes
    .map(
      (recipe) => `
        <article class="recipe-item">
          <div class="recipe-header">
            <h3>${recipe.name}</h3>
            <span class="recipe-meta">${recipe.category} · ${new Date(recipe.created_at).toLocaleDateString()}</span>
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

clearListButton.addEventListener("click", () => {
  recipeList.innerHTML = "<p>No recipes are displayed.</p>";
});

showSavedButton.addEventListener("click", () => {
  loadRecipes();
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

  try {
    const response = await fetch(`${apiRoot}/recipes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Save failed");

    message.textContent = "Recipe saved successfully!";
    message.className = "message success";
    form.reset();
    recipeList.innerHTML = `
      <article class="recipe-item">
        <div class="recipe-header">
          <h3>${result.name}</h3>
          <span class="recipe-meta">${result.category} · ${new Date(result.created_at).toLocaleDateString()}</span>
        </div>
        <div class="recipe-body">
          <p><strong>Ingredients:</strong><br>${result.ingredients.replace(/\n/g, "<br>")}</p>
          <p><strong>Instructions:</strong><br>${result.instructions.replace(/\n/g, "<br>")}</p>
        </div>
      </article>
      <p class="message">This shows the recipe you just added. Click Show Saved Recipes to load earlier saved recipes from the database.</p>
    `;
  } catch (error) {
    message.textContent = error.message;
    message.className = "message error";
    console.error(error);
  }
});
