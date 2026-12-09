const form = document.getElementById("form");
const submitBtn = document.getElementById("submit_form");
const categorySelect = document.getElementById("category");
const output = document.getElementById("output");


let user = JSON.parse(localStorage.getItem("user"));

function displayUser() {
    document.getElementById("first_letter").textContent = user.full_name[0];
    document.getElementById("full_name").textContent = user.full_name;
}

displayUser();

function createNewTicket() {

    let category = form.category.value;
    let subject = form.subject.value;
    let description = form.desc.value;

    if(category == "") {

        let categorySpan = document.getElementById("category_span");
        categorySpan.textContent = "(Category cannot be empty)";
        
        categorySpan.style.color = "red";
        return;
    }
    
    else if (subject == "") {
        
        let subjectSpan = document.getElementById("subject_span");
        
        subjectSpan.textContent = "(Subject field cannot be empty)";
        
        subjectSpan.style.color = "red";
         

         return;
         
    }
    
    else if (description == "") {

        let descSpan = document.getElementById("desc_span");
        
        descSpan.textContent = "(Description field cannot be empty)";

        descSpan.style.color = "red";
            
        return;
     }
    
    let newMessage = {
        user_id: user.id,
        category,
        subject,
        description
    }
    
    output.textContent = "Submitting your ticket...";
    output.classList.remove("error", "success");

    fetch("http://127.0.0.1:8000/tickets", {
        method: "POST",
        headers: {
           "Content-Type": "application/json" 
        },
        body: JSON.stringify(newMessage)
    })
    .then(async res => {
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || data.detail || "Unable to submit your ticket.");
        }
        return data;
    })
    .then(data => {
        output.classList.remove("error");
        output.classList.add("success");
        const ticketId = data.ticket?.id ?? data.ticket_id ?? data.id;
        output.textContent = data.message || "Your ticket was submitted successfully.";
        if (ticketId !== undefined) {
            output.textContent += ` Ticket ID: ${ticketId}.`;
        }
        form.reset();
    })
    .catch(error => {
        output.classList.remove("success");
        output.classList.add("error");
        output.textContent = error.message;
    });
}


function addCategory() {


    fetch("http://127.0.0.1:8000/category")
    .then(res => {
        return res.json()
    })

    .then( data => {
        
        for (const category of data) {
            
            let option = document.createElement("option");
    
            option.value = category.name;
            option.textContent = category.name;
    
            categorySelect.append(option)
        };
    })
    .catch(error => {
        console.log(error.message)
    });

}


addCategory();

form.addEventListener("submit", (e) => {
    e.preventDefault();

    createNewTicket();

})

submitBtn.addEventListener("click", (e) => {

    e.preventDefault();

    createNewTicket();
})

document.getElementById("logout").addEventListener("click", () => {
    localStorage.removeItem("user");
    window.location.href = "login.html";
});