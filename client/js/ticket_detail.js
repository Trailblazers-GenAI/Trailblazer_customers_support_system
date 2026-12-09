const backToViewTicket = document.getElementById("back_to_view_tickets");
const ticketSubject = document.getElementById("ticket_subject");
const ticketDetail = document.getElementById("ticket_detail");
const ticketStatuses = document.querySelectorAll(".ticket_status");
const ticketCategory = document.getElementById("ticket_category");
const ticketLastUpdate = document.getElementById("ticket_last_update");
const sendMessageBtn = document.getElementById("send_message");
const conversationContainer = document.getElementById("conversation_container");
const numberOfReplies = document.getElementById("num_of_replies");


let user = JSON.parse(localStorage.getItem("user"));

function displayUser() {
    document.getElementById("first_letter").textContent = user.full_name[0];
    document.getElementById("full_name").textContent = user.full_name;
}

displayUser();

let ticket_id = new URL(window.location.href).searchParams.get("id");

let messagesList;
let ticket;

function create_ticket_detail(ticket) {

    let id = document.createElement("p").textContent = "Ticket " + ticket.id + " • ";
    let ticket_create_time = document.createElement("time").textContent = convert_date(ticket.created_at);
    ticket_create_time.datetime = ticket.created_at;

    ticketDetail.append(id);
    ticketDetail.append(ticket_create_time);
}


function create_user_initial_meassage_container(user, ticket, messages){

    let html = `
        <div class="message_container">
            <div class="message_head">
            <div class="avatar">${user.full_name[0].toUpperCase()}</div>
            <div class="message_details">
                <p class="user_name">${user.full_name}</p>
                <time datetime="">${convert_date(ticket.created_at)}</time>
            </div>
            </div>
            <div class="message_content">
            <article>${ticket.description}</article>
            </div>
        </div>
    `;

    conversationContainer.innerHTML = html;

    numberOfReplies.textContent = `${messages.length}`;
};

function createMessage(messageObj) {

    let div = document.createElement("div");
    let writer = messageObj.user_id == user.id ? user : null;

    div.className = "message_container";

    !writer ? div.classList.add("reply") : "";

    div.innerHTML = `
        <div class="message_head">
        <div class="avatar ${!writer ? "support": ""}">${writer ? writer.full_name[0].toUpperCase(): "C"}</div>
        <div class="message_details">
            <p class="user_name">${writer ? writer.full_name: "Confidence · Support team"}</p>
            <time datetime="">${messageObj.created_at}</time>
        </div>
        </div>
        <div class="message_content">
        <article>${messageObj.message}</article>
        </div>
    `;

    return div;
};


function renderConversationContainer(user, ticket, ticket_messages) {
    
    create_user_initial_meassage_container(user, ticket, ticket_messages);

    if(ticket_messages.length == 0) return;


    for (const message of ticket_messages) {
        
        conversationContainer.appendChild(createMessage(message))
    }

};

async function fetchTicket(id) {

    try {

        let response = await fetch(`http://127.0.0.1:8000/tickets/${id}`);
    
        let data = await response.json();
    
        return data;
        
    } catch (error) {
        
        console.log(error.message)

        return [];
    }
    
};

async function fetchMessages(id) {

    try {
        
        let response = await fetch(`http://127.0.0.1:8000/ticket/${id}/message`);

        if(response.status == 404) {
            return []
        }
    
        let data = await response.json();
    
        return data;

    } catch (error) {

        console.log(error.message)
        
        return []
    }

};

function convert_date(date) {
        
    let converted_date = new Date(date).toLocaleString("en-NG", {
        day: "2-digit",
        month: "short",  
        year: "numeric"
    });

    return converted_date;
 };


function renderStatus(ticket) {

    for (const status of ticketStatuses) {
        
        status.textContent = ticket.status;
        status.classList.add(ticket.status.toLowerCase().replace(" ", "_"));
    }
}

Promise.all([

    fetchTicket(ticket_id),
    fetchMessages(ticket_id)

]).then(([ticket_return, messagesList_return]) => {

    ticket = ticket_return;

    messagesList = messagesList_return;

    ticketSubject.textContent = ticket_return.subject;


    // Ticket Info
    
    ticketCategory.textContent = ticket_return.category;
    ticketLastUpdate.textContent = convert_date(ticket_return.updated_at);

    create_ticket_detail(ticket_return);
    renderConversationContainer(user, ticket_return, messagesList_return);
    renderStatus(ticket_return)
    
});








backToViewTicket.addEventListener("click", () => {
    window.location.href = "./view_tickets.html";

})

sendMessageBtn.addEventListener("click", e => {

    e.preventDefault();

    let replyInput = document.getElementById("reply")

    let message = replyInput.value;

    if(!message) return;

    
    
    fetch(`http://127.0.0.1:8000/ticket/message`, {

        method: "POST",
        headers: {
            "Content-Type": "application/json" 
        },
        
        body: JSON.stringify({
            ticket_id,
            user_id: user.id,
            message
        })
    })
    .then(res => {
        return res.json()
    })
    
    .then( data => {
        
        messagesList.push(data);
        
        renderConversationContainer(user, ticket, messagesList);
        replyInput.value = "";
    })
    .catch(error => {
        console.log(error.message)
    });
});

document.getElementById("logout").addEventListener("click", () => {
    localStorage.removeItem("user");
    window.location.href = "login.html";
});