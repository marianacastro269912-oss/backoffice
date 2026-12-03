redirectIfLoggedIn();

const form = document.getElementById("login-form");
const msg = document.getElementById("msg");
const submitBtn = form.querySelector("button[type=submit]");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  showMessage(msg, "");
  submitBtn.disabled = true;

  try {
    const data = await apiFetch("/auth/login", {
      method: "POST",
      body: {
        email: form.email.value.trim(),
        password: form.password.value
      }
    });

    const token = data && (data.token || data.access_token || data.accessToken
      || (data.data && (data.data.token || data.data.access_token)));
    if (!token) throw new Error("La API no devolvió un token.");

    saveToken(token);
    saveUser(data.user);
    window.location.replace("home.html");
  } catch (err) {
    showMessage(msg, err.message);
    submitBtn.disabled = false;
  }
});
