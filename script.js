const supabaseUrl = "https://htjouwugxoixdrastntj.supabase.co";
const supabaseKey = "sb_publishable_yILAIL0YTIuzQQ9QHYcG7A_6K7lP_QS";
const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);
const url = "https://www.themealdb.com/api/json/v1/1/filter.php?i=";
const instructionsURL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("login-form");
  const registrationForm = document.getElementById("registration-form");

  checkLogin();
  displayShelfRecipes();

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
      searchResults.replaceChildren();

      recipes.forEach((recipe) => {
        console.log(recipe);
        listRecipe(searchResults, recipe.strMeal, recipe.strMealThumb);
      });
    });
  }

  const modal = document.getElementById("recipe-modal");
  const closeBook = document.getElementById("close-book");
  if (closeBook) {
    closeBook.addEventListener("click", () => {
      modal.close();
    });
  }

  const newRecipeModal = document.getElementById("new-recipe-modal");
  const add = document.getElementById("add");
  if (add) {
    add.addEventListener("click", () => {
      newRecipeModal.showModal();
    });
  }

  const cancel = document.getElementById("cancel-recipe");
  if (cancel) {
    cancel.addEventListener("click", () => {
      console.log("hi");
      newRecipeModal.close();
    });
  }

  if (searchResults) {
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
      const ingredients = getIngredients(recipe);
      const ingredientsContainer =
        document.getElementById("recipe-ingredients");
      ingredientsContainer.replaceChildren();
      ingredients.forEach((ingredient) => {
        const listIngredient = document.createElement("li");
        listIngredient.textContent = ingredient;
        ingredientsContainer.appendChild(listIngredient);
      });
      modal.showModal();
    });
  }

  //populate ingredients list in array and create new elements for the ingredients to append as bullet points in the form
  const ingredientList = document.getElementById("ingredient-list");
  const addIngredientButton = document.getElementById("add-ingredient");
  const newIngredients = document.getElementById("new-ingredients");
  const newIngredientInput = document.getElementById("new-ingredient");
  const ingredientArr = [];

  if (ingredientList && addIngredientButton && newIngredients) {
    addIngredientButton.addEventListener("click", () => {
      const newIngredient = newIngredientInput.value.trim();
      if (!newIngredient) return;
      ingredientArr.push(newIngredient);

      console.log(ingredientArr);
      const newIngredientBullet = document.createElement("li");
      newIngredientBullet.textContent = newIngredient;
      newIngredients.appendChild(newIngredientBullet);
    });
  }

  // Save recipe in database
  const newRecipeForm = document.getElementById("new-recipe-form");
  const newRecipeMessageContainer = document.getElementById(
    "new-recipe-message-container",
  );
  if (newRecipeForm) {
    newRecipeForm.addEventListener("submit", async (e) => {
      console.log("new recipe form submitted");

      e.preventDefault();

      const name = document.getElementById("recipe-name").value;
      const instructions = document.getElementById("instructions").value;
      const image = document.getElementById("recipe-image").files[0];
      addRecipe(name, ingredientArr, instructions, image);
    });
  }

  const profileBtn = document.getElementById("profile");
  const dropdown = document.getElementById("profile-menu");
  profileBtn.addEventListener("click", () => {
    dropdown.classList.toggle("show");
  });
  function getIngredients(recipe) {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = recipe[`strIngredient${i}`];
      const measure = recipe[`strMeasure${i}`];
      console.log(measure + " " + ingredient);
      if (ingredient?.trim()) {
        ingredients.push(`${measure || ""} ${ingredient}`.trim());
      }
    }
    return ingredients;
  }

  async function getImageUrl(imagePath) {
    if (!imagePath) return;
    console.log(imagePath);

    const { data, error } = await supabaseClient.storage
      .from("recipe-images")
      .createSignedUrl(imagePath, 3600);
    if (error) {
      console.error("Failed to retrieve image");
      return;
    }
    return data.signedUrl;
  }

  async function displayShelfRecipes() {
    const shelfContainer = document.getElementById("shelfContainer");
    if (!shelfContainer) return;
    const myRecipes = await getUserRecipes();
    shelfContainer.replaceChildren();
    for (const recipe of myRecipes) {
      const image = await getImageUrl(recipe.image_url);
      listRecipe(shelfContainer, recipe.name, image);
    }

    shelfContainer.addEventListener("click", async (e) => {
      const card = e.target.closest(".recipe-card");
      console.log(card);
      if (!card) return;
      const name = card.dataset.name;
      const recipe = await findMyRecipeByName(name);
      console.log(recipe);

      console.log(name);
      const recipeTitle = document.getElementById("recipe-title");
      console.log(recipeTitle);
      if (!recipeTitle) return;
      recipeTitle.textContent = name;
      const image = await getImageUrl(recipe.image_url);

      document.getElementById("recipe-img").src = image;
      document.getElementById("recipe-instructions").textContent =
        recipe.instructions;

      const { data, error } = await supabaseClient
        .from("recipes")
        .select("*")
        .eq("name", name)
        .single();

      console.log(data);
      const ingredientsContainer =
        document.getElementById("recipe-ingredients");
      ingredientsContainer.replaceChildren();
      const ingredients = data.ingredients;
      ingredients.forEach((ingredient) => {
        const listIngredient = document.createElement("li");
        listIngredient.textContent = ingredient;
        ingredientsContainer.appendChild(listIngredient);
      });
      modal.showModal();
    });
  }

  async function addRecipe(name, ingredientArr, instructions, image) {
    const {
      data: { user },
      error: authError,
    } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      console.error("User is not signed in");
      return;
    }
    if (image) {
      const imageURL = await uploadImage(image, user.id);
      if (!imageURL) return;

      const { data, error } = await supabaseClient.from("recipes").insert({
        user_id: user.id,
        name: name,
        ingredients: ingredientArr,
        instructions: instructions,
        image_url: imageURL,
      });
      if (error) {
        newRecipeMessageContainer.textContent = "Failed to add recipe";
        return;
      }
    } else {
      const { data, error } = await supabaseClient.from("recipes").insert({
        user_id: user.id,
        name: name,
        ingredients: ingredientArr,
        instructions: instructions,
      });
      if (error) {
        newRecipeMessageContainer.textContent = "Failed to add recipe";
        return;
      }
    }

    newRecipeMessageContainer.textContent = "Recipe successfully added!";
  }

  async function getUserRecipes() {
    const {
      data: { user },
      error: authError,
    } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      console.error("User is not signed in");
      return;
    }
    const { data, error } = await supabaseClient
      .from("recipes")
      .select("*")
      .eq("user_id", user.id);
    if (error) {
      console.log("Failed to retrieve recipes");
      return [];
    }
    return data;
  }

  async function uploadImage(image, userId) {
    const filePath = `${userId}/${crypto.randomUUID()}-${image.name}`;
    const { data, error } = await supabaseClient.storage
      .from("recipe-images")
      .upload(filePath, image);
    if (error) {
      newRecipeMessageContainer.textContent = "Failed to add recipe";

      console.log("image upload failed: ", error.message);
      return null;
    }
    return data.path;
  }
  async function findRecipeByIngredient(i) {
    const response = await fetch(`${url}${encodeURIComponent(i)}`);
    const data = await response.json();
    return data.meals;
  }

  async function findRecipeByName(n) {
    const response = await fetch(`${instructionsURL}${encodeURIComponent(n)}`);
    const data = await response.json();
    return data.meals[0];
  }

  async function findMyRecipeByName(n) {
    const { data, error } = await supabaseClient
      .from("recipes")
      .select("*")
      .eq("name", n)
      .single();
    if (error) {
      console.log("Failed to retrieve recipe details", error.message);
      return;
    }
    return data;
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
      data: { session },
    } = await supabaseClient.auth.getSession();
    const shelf = document.getElementById("shelf");
    const logoutButton = document.getElementById("logout");
    const loginButton = document.getElementById("login");

    shelf.hidden = !session;

    loginButton.hidden = !!session;
    logoutButton.hidden = !session;
    console.log(logoutButton.hidden);
    logoutButton.addEventListener("click", () => {
      supabaseClient.auth.signOut();
      supabaseClient.auth.onAuthStateChange((e, session) => {
        shelf.hidden = !session;
        logoutButton.hidden = !session;
        loginButton.hidden = !!session;
      });
    });
  }
});
