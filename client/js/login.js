import { API_URL } from "./config.js";
import { handlePassword } from "./auth.js";

handlePassword();
const form = document.getElementById("login_form");
const formMessage = document.getElementById("form_message");
const submitBtn = document.getElementById("submit_btn");

form.addEventListener("submit", async e => {
    e.preventDefault();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    formMessage.textContent = "";
    submitBtn.disabled = true;
    submitBtn.textContent = "Logging in...";

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: email, password: password })
        });
        const data = await response.json();
        if (!response.ok) {
            formMessage.textContent = typeof data.detail == "string" ? data.detail : "Login failed. Check your details.";
            return;
        }
        if (!data.id) {
            formMessage.textContent = "Login response is missing user information.";
            return;
        }
        localStorage.setItem("user", JSON.stringify(data));
        window.location.href = "view_tickets.html";
    } catch (error) {
        formMessage.textContent = "Unable to log in. Please try again.";
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Log in";
    }
});

if (new URLSearchParams(window.location.search).get("registered") == "true") {
    document.getElementById("registration_message").classList.remove("hidden");
}
