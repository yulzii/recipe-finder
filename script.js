const supabaseUrl = "https://htjouwugxoixdrastntj.supabase.co";
const supabaseKey = "sb_publishable_yILAIL0YTIuzQQ9QHYcG7A_6K7lP_QS";
const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);

document.addEventListener("DOMContentLoaded", () => {
  const loginform = document.getElementById("login_form");
  console.log(loginform);
  console.log("h9i");

  if (loginform) {
    loginform.addEventListener("submit", async (e) => {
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
      }
    });
  }
});
