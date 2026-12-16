const supabaseUrl = "https://htjouwugxoixdrastntj.supabase.co";
const supabaseKey = "sb_publishable_yILAIL0YTIuzQQ9QHYcG7A_6K7lP_QS";
const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);
const url = "https://www.themealdb.com/api/json/v1/1/filter.php?i=";
const instructionsURL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("login-form");
  const registrationForm = document.getElementById("registration-form");

  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      console.log("login form submitted");

      e.preventDefault();

      const email = document.getElementById("email").value;
      const pass = document.getElementById("password").value;
      const message = document.getElementById("login-message");
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: pass,
      });
      if (error) {
        message.textContent = error.message;
      } else {
        message.textContent = "Login Successful.";
        window.location.href = "index.html";
      }
    });
  }
  if (registrationForm) {
    registrationForm.addEventListener("submit", async (e) => {
      console.log("registration form submitted");

      e.preventDefault();
      const user = document.getElementById("username").value;
      const email = document.getElementById("email").value;
      const pass = document.getElementById("password").value;
      const message = document.getElementById("registration-message");
      const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: pass,
        options: {
          data: {
            username: user,
          },
        },
      });
      if (error) {
        message.textContent = error.message;
      } else {
        message.textContent =
          "A link has been sent to your email. Please check your inbox and follow the steps to activate your account.";
      }
    });
  }

  const searchbox = document.getElementById("searchbox");
  const searchResults = document.getElementById("search-results");

  if (searchbox) {
    searchbox.addEventListener("submit", async (e) => {
      console.log("Search initiated");

      e.preventDefault();

      const ingredient = document.getElementById("ingredient").value.trim();
      const recipes = await findRecipeByIngredient(ingredient);
      recipes.forEach((recipe) => {
        console.log(recipe);
        listRecipe(searchResults, recipe.strMeal, recipe.strMealThumb);
        // searchResults.textContent += recipe.strMeal + ", ";
      });
    });
  }

  const modal = document.getElementById("recipe-modal");

  document.getElementById("close-book").addEventListener("click", () => {
    modal.close();
  });

  searchResults.addEventListener("click", async (e) => {
    const card = e.target.closest(".recipe-card");
    console.log(card);
    if (!card) return;
    const name = card.dataset.name;
    const recipe = await findRecipeByName(name);
    console.log(recipe);
    document.getElementById("recipe-title").textContent = name;
    document.getElementById("recipe-img").src = recipe.strMealThumb;
    document.getElementById("recipe-instructions").textContent =
      recipe.strInstructions;
    modal.showModal();
  });

  async function findRecipeByIngredient(i) {
    const response = await fetch(`${url}${encodeURIComponent(i)}`);
    const data = await response.json();
    return data.meals;
  }

  // if
  // const instructionContainer = document.getElementById("instructionContainer");
  // if(instructionContainer){
  //   console.log("loading instructions...");
  //   findInstructionsByName()
  // }

  async function findRecipeByName(n) {
    const response = await fetch(`${instructionsURL}${encodeURIComponent(n)}`);
    const data = await response.json();
    return data.meals[0];
  }

  function listRecipe(location, name, image) {
    const recipeBox = document.createElement("div");
    const recipeName = document.createElement("h3");
    const recipeImage = document.createElement("img");
    recipeName.textContent = name;
    recipeBox.appendChild(recipeName);
    recipeImage.setAttribute("src", image);
    recipeBox.className = "recipe-card";
    recipeBox.dataset.name = name;
    recipeBox.appendChild(recipeImage);

    location.appendChild(recipeBox);
  }

  function displayInstructionsBook(location, meal) {
    const recipeBox = document.createElement("div");
    const recipeName = document.createElement("h3");
    const recipeImage = document.createElement("img");
    recipeName.textContent = name;
    recipeBox.appendChild(recipeName);
    recipeImage.setAttribute("src", image);
    recipeBox.className = "recipe-card";
    recipeBox.appendChild(recipeImage);

    location.appendChild(recipeBox);
  }

  async function checkLogin() {
    const {
      data: { user },
    } = await supabaseClient.auth.getUser();
    console.log(user);
  }
});
