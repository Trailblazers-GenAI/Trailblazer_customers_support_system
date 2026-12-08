import { API_URL } from "./config.js";

let user;
try {
    user = JSON.parse(localStorage.getItem("user"));
} catch (error) {
    localStorage.removeItem("user");
}
const userId = user ? user.id : null;
const fullName = user && user.full_name ? user.full_name : "User";
const search = document.getElementById("search");
const headerSearch = document.getElementById("header_search");
const outcome = document.getElementById("outcome");
const sort = document.getElementById("sort");
const tickets_container = document.getElementById("tickets_container");
const pagination = document.getElementById("pagination");
let globaltickets = [];
let currentPage = 1;
const pageSize = 3;

document.getElementById("username").textContent = fullName;
document.getElementById("avatar").textContent = fullName.charAt(0).toUpperCase();
document.getElementById("logout").addEventListener("click", () => {
    localStorage.removeItem("user");
    window.location.href = "login.html";
});

async function fetchTickets() {
    try {
        const response = await fetch(`${API_URL}/tickets`);
        // The backend returns 404 when there are no tickets.
        if (response.status == 404) {
            globaltickets = [];
            document.getElementById("resolved_count").textContent = "0 tickets resolved";
            displayTickets();
            return;
        }
        if (!response.ok) throw new Error("Unable to load tickets");
        const data = await response.json();
        globaltickets = data.filter(ticket => ticket.user_id == userId && ticket.status.toLowerCase() == "resolved");
        document.getElementById("resolved_count").textContent = `${globaltickets.length} tickets resolved`;
        displayTickets();
    } catch (error) {
        tickets_container.textContent = "Unable to load ticket history. Please refresh and try again.";
    }
}

function createTicketCard(ticket) {
    const card = document.createElement("a");
    card.className = "ticket_card";
    card.href = `ticket_detail.html?id=${encodeURIComponent(ticket.id)}`;
    card.innerHTML = `<div><span class="ticket_id"></span><p class="ticket_subject"></p><span class="ticket_category"></span></div><span class="resolved_date"></span><span class="status">● Resolved ›</span>`;
    card.querySelector(".ticket_id").textContent = `#RL-${ticket.id}`;
    card.querySelector(".ticket_subject").textContent = ticket.subject;
    card.querySelector(".ticket_category").textContent = ticket.category;
    // The backend does not provide the actual resolution date yet.
    card.querySelector(".resolved_date").textContent = "Date unavailable";
    return card;
}

function displayTickets() {
    const input = search.value.trim().toLowerCase();
    let tickets = globaltickets.filter(ticket => {
        return (ticket.subject.toLowerCase().includes(input) || `#rl-${ticket.id}`.includes(input)) && (outcome.value == "all" || ticket.status.toLowerCase() == outcome.value.toLowerCase());
    });
    // Sort by the last update date until resolution dates are available.
    tickets.sort((a, b) => {
        const dateA = new Date(a.updated_at || a.created_at || 0);
        const dateB = new Date(b.updated_at || b.created_at || 0);
        if (sort.value == "oldest") return dateA - dateB;
        return dateB - dateA;
    });
    const totalPages = Math.ceil(tickets.length / pageSize);
    const start = (currentPage - 1) * pageSize;
    const pageTickets = tickets.slice(start, start + pageSize);
    tickets_container.innerHTML = "";
    if (pageTickets.length == 0) {
        tickets_container.innerHTML = `<p class="empty_message">No resolved tickets found.</p>`;
    } else {
        pageTickets.forEach(ticket => tickets_container.appendChild(createTicketCard(ticket)));
    }
    document.getElementById("showing_length").textContent = `Showing ${pageTickets.length} of ${tickets.length} resolved tickets`;
    pagination.innerHTML = "";
    for (let i = 1; i <= totalPages; i++) {
        const button = document.createElement("button");
        button.textContent = i;
        if (i == currentPage) {
            button.classList.add("active");
            button.setAttribute("aria-current", "page");
        }
        button.addEventListener("click", () => {
            currentPage = i;
            displayTickets();
        });
        pagination.appendChild(button);
    }
}

search.addEventListener("input", () => {
    headerSearch.value = search.value;
    currentPage = 1;
    displayTickets();
});
headerSearch.addEventListener("input", () => {
    search.value = headerSearch.value;
    currentPage = 1;
    displayTickets();
});
outcome.addEventListener("change", () => {
    currentPage = 1;
    displayTickets();
});
sort.addEventListener("change", () => {
    currentPage = 1;
    displayTickets();
});

if (!userId) {
    window.location.href = "login.html";
} else {
    fetchTickets();
}
