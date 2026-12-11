const supabaseUrl = "https://htjouwugxoixdrastntj.supabase.co";
const supabaseKey = "sb_publishable_yILAIL0YTIuzQQ9QHYcG7A_6K7lP_QS";
const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);
const url = "https://www.themealdb.com/api/json/v1/1/filter.php?i=";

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
        searchResults.textContent += recipe.strMeal + ", ";
      });
    });
  }

  async function findRecipeByIngredient(i) {
    const response = await fetch(`${url}${encodeURIComponent(i)}`);
    const data = await response.json();
    return data.meals;
  }
  async function checkLogin() {
    const {
      data: { user },
    } = await supabaseClient.auth.getUser();
    console.log(user);
  }
});
