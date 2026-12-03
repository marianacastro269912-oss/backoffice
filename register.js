redirectIfLoggedIn();

const form = document.getElementById("register-form");
const msg = document.getElementById("msg");
const submitBtn = form.querySelector("button[type=submit]");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  showMessage(msg, "");

  if (form.password.value !== form.confirm.value) {
    showMessage(msg, "Las contraseñas no coinciden.");
    return;
  }

  submitBtn.disabled = true;
  try {
    await apiFetch("/auth/register", {
      method: "POST",
      body: {
        name: form.elements["name"].value.trim(),
        itsonId: form.itsonId.value.trim(),
        email: form.email.value.trim(),
        password: form.password.value
      }
    });
    showMessage(msg, "Cuenta creada. Redirigiendo al inicio de sesión...", "ok");
    setTimeout(() => window.location.replace("login.html"), 1200);
  } catch (err) {
    showMessage(msg, err.message);
    submitBtn.disabled = false;
  }
});
