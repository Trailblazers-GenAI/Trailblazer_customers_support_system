import { API_URL } from "./config.js";
import { handlePassword } from "./auth.js";

handlePassword();
const form = document.getElementById("register_form");
const formMessage = document.getElementById("form_message");
const submitBtn = document.getElementById("submit_btn");

form.addEventListener("submit", async e => {
    e.preventDefault();
    const fullName = document.getElementById("full_name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    formMessage.textContent = "";
    if (!fullName || password.length < 8) {
        formMessage.textContent = "Enter your name and a password of at least 8 characters.";
        return;
    }
    submitBtn.disabled = true;
    submitBtn.textContent = "Creating account...";
    try {
        const response = await fetch(`${API_URL}/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ full_name: fullName, email: email, password: password })
        });
        const data = await response.json();
        if (!response.ok) {
            formMessage.textContent = typeof data.detail == "string" ? data.detail : "Registration failed. Check your details.";
            return;
        }
        window.location.href = "login.html?registered=true";
    } catch (error) {
        formMessage.textContent = "Unable to create account. Please try again.";
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Create account";
    }
});
