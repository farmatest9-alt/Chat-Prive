// ===================================
// Connexion Socket.IO
// ===================================
const socket = io();

// ===================================
// Pseudo
// ===================================
let username = "";

while (!username) {
    username = prompt("Entrez votre pseudo :");

    if (username !== null) {
        username = username.trim();
    }
}

socket.emit("new user", username);

// ===================================
// Eléments HTML
// ===================================
const usersList = document.getElementById("users");
const form = document.getElementById("form");
const input = document.getElementById("input");
const messages = document.getElementById("messages");
const selectedUser = document.getElementById("selected-user");

// ===================================
// Variables
// ===================================
let users = {};
let currentUser = null;
const conversations = {};
const lastMessages = {};

// ===================================
// Afficher la liste des utilisateurs
// ===================================
socket.on("users list", (list) => {

    users = list;

    usersList.innerHTML = "";

    for (const id in users) {

        if (id === socket.id) continue;

        const li = document.createElement("li");

        li.textContent = users[id].username;
        li.dataset.id = id;

        if (id === currentUser) {
            li.classList.add("active");
        }

        li.onclick = () => {

            currentUser = id;

            selectedUser.textContent =
                "Conversation avec : " + users[id].username;

            document.querySelectorAll("#users li")
                .forEach(item => item.classList.remove("active"));

            li.classList.add("active");

            afficherConversation(id);

        };

        usersList.appendChild(li);

    }

});

// ===================================
// Afficher une conversation
// ===================================
function afficherConversation(id) {

    messages.innerHTML = "";

    if (!conversations[id]) return;

    conversations[id].forEach(msg => {

        const div = document.createElement("div");

        div.classList.add("message");

        if (msg.me)
            div.classList.add("me");
        else
            div.classList.add("other");

        div.innerHTML =
            `<strong>${msg.from}</strong><br>${msg.message}`;

        messages.appendChild(div);

    });

    messages.scrollTop = messages.scrollHeight;

}

// ===================================
// Envoyer un message
// ===================================
form.addEventListener("submit", (e) => {

    e.preventDefault();

    if (!currentUser) {

        alert("Sélectionnez un utilisateur.");

        return;

    }

    const text = input.value.trim();

    if (text === "") return;

    if (!conversations[currentUser])
        conversations[currentUser] = [];

    conversations[currentUser].push({

        from: "Moi",
        message: text,
        me: true

    });

    afficherConversation(currentUser);

    socket.emit("private message", {

        to: currentUser,
        message: text

    });

    input.value = "";
    input.focus();

});

// ===================================
// Réception d'un message
// ===================================
socket.on("private message", (data) => {

    // Ignorer le retour du serveur pour nos propres messages
    if (data.from === "Moi") return;

    const senderId = data.fromId;

    if (!conversations[senderId])
        conversations[senderId] = [];

    conversations[senderId].push({

        from: data.from,
        message: data.message,
        me: false

    });

    if (currentUser === senderId) {

        afficherConversation(senderId);

    }

});