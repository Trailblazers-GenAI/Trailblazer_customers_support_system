export function handlePassword() {
    const password = document.getElementById("password");
    const showPassword = document.getElementById("show_password");

    showPassword.addEventListener("click", () => {
        if (password.type == "password") {
            password.type = "text";
            showPassword.textContent = "Hide";
            showPassword.setAttribute("aria-pressed", "true");
        } else {
            password.type = "password";
            showPassword.textContent = "Show";
            showPassword.setAttribute("aria-pressed", "false");
        }
    });
}
