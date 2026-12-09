const statusItemsContainer = document.getElementById("status_items");
const ticketContainer = document.getElementById("tickets_table");
const searchInput = document.getElementById("search");



let user = JSON.parse(localStorage.getItem("user"));

function displayUser() {
    
    document.getElementById("first_letter").textContent = user.full_name[0];
    document.getElementById("full_name").textContent = user.full_name;
}

displayUser();

let tickets = [];
let activeStatus = "all";

function RenderEachStatusNumber() {

    if (tickets.length == 0) return;

    let all_status_length =  tickets.length;
    let open_status_length = tickets.filter(ticket => ticket.status.toLowerCase() == "open").length;
    let resolved_status_length = tickets.filter(ticket => ticket.status.toLowerCase() == "resolved").length;
    let inProgress_status_length = tickets.filter(ticket => ticket.status.toLowerCase() == "in progress").length;

    document.getElementById("all_number").textContent = all_status_length;
    document.getElementById("open_number").textContent = open_status_length;
    document.getElementById("resolved_number").textContent = resolved_status_length;
    document.getElementById("inprogress_number").textContent = inProgress_status_length;

}


function createTicketRow(ticket) {

    function convert_date(date) {
        
        let converted_date = new Date(date).toLocaleString("en-NG", {
            day: "2-digit",
            month: "short",  
            year: "numeric"
        });

        return converted_date;
    }




    let html = `
        <a href="./ticket_detail.html?id=${ticket.id}" class="ticket_row">
            <div class="ticket_details">
            <p class="ticket_id">PUAI-00${ticket.id}</p>
            <p class="ticket_desc">${ticket.subject}</p>
            <p class="ticket_category">${ticket.category} · <span class="ticket_verdict" >${ticket.category.toLowerCase() === "open" ? "Reply from support" : "Awaiting reply"}</span></p>
            </div>

            <div class="ticket_status"><p class=${ticket.status.toLowerCase().replace(" ", "_")}> ${ticket.status} </p></div>
            <div class="ticket_created_at desktop"> <time datetime="">${convert_date(ticket.created_at)}</time> </div>
            <div class="ticket_update desktop"> <p>${convert_date(ticket.updated_at)}</p> </div>
        </a>
    `;

    return html;
};

function renderTickets(tickets) {

    if (tickets.length === 0) {
        
        ticketContainer.innerHTML = `
            <div class = 'no_tickets' >
                <p>No Available Ticket.</p>
            </div>
        `;

        return;
    }
    
    let ticket_rows = tickets.map(ticket => createTicketRow(ticket)).join(" ");

    ticketContainer.innerHTML = ticket_rows;

    // console.log(ticketContainer)
    // console.log(ticket_rows)

};

function filterByStatus(status) {
    return status !== "all"
        ? tickets.filter(ticket => ticket.status.toLowerCase() === status.toLowerCase())
        : tickets;
};

function filterBySearch(filteredTickets) {
    const query = searchInput.value.trim().toLowerCase();
    if (!query) return filteredTickets;

    return filteredTickets.filter(ticket => {
        const ticketId = String(ticket.id ?? "").toLowerCase();
        const displayId = `puai-00${ticketId}`;
        const searchableText = [ticket.subject, ticket.description, ticket.category]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        return ticketId.includes(query) || displayId.includes(query) || searchableText.includes(query);
    });
}

function renderFilteredTickets() {
    const filteredTickets = filterBySearch(filterByStatus(activeStatus));
    renderTickets(filteredTickets);
    document.getElementById("showing").textContent = `showing ${filteredTickets.length} of ${tickets.length}`;
}

fetch(`http://127.0.0.1:8000/tickets?user_id=${user.id}`)

.then(res => {
    
    
    if(res.status == 404) {
        return []
    }
    
    return res.json()
})
.then(data => {
    console.log(user.id)
    tickets = data ? data : [];

    // console.log(tickets)
    RenderEachStatusNumber();

    renderFilteredTickets();
})





statusItemsContainer.addEventListener("click", e => {

    let status_item = e.target.closest(".status_item");

    if (!status_item) return;

    if(status_item.classList.contains("active")) return;

    status_item.classList.add("active");
    
    for (const items of statusItemsContainer.children) {
        
        if (items.textContent !== status_item.textContent) {
            items.classList.remove("active");
        }
    }

    activeStatus = status_item.dataset.status;
    renderFilteredTickets();
});


searchInput.addEventListener("input", renderFilteredTickets);

document.getElementById("logout").addEventListener("click", () => {
    localStorage.removeItem("user");
    window.location.href = "login.html";
});