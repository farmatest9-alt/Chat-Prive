const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server);

app.use(express.static("public"));

// ===============================
// Utilisateurs connectés
// ===============================
const users = {};

// ===============================
// Connexion
// ===============================
io.on("connection", (socket) => {

    console.log("Connexion :", socket.id);

    // -----------------------------
    // Nouvel utilisateur
    // -----------------------------
    socket.on("new user", (username) => {

        users[socket.id] = {
            id: socket.id,
            username: username
        };

        console.log(`${username} connecté`);

        io.emit("users list", users);

    });

    // -----------------------------
    // Message privé
    // -----------------------------
    socket.on("private message", (data) => {

        const sender = users[socket.id];

        if (!sender) return;

        const message = {
            fromId: sender.id,
            from: sender.username,
            message: data.message
        };

        // Envoi au destinataire
        io.to(data.to).emit("private message", message);

        // Retour à l'expéditeur
        socket.emit("private message", {
            fromId: sender.id,
            from: "Moi",
            message: data.message
        });

    });

    // -----------------------------
    // Déconnexion
    // -----------------------------
    socket.on("disconnect", () => {

        if (users[socket.id]) {

            console.log(`${users[socket.id].username} déconnecté`);

            delete users[socket.id];

            io.emit("users list", users);

        }

    });

});

// ===============================
// Lancement du serveur
// ===============================
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {

    console.log("--------------------------------");
    console.log(" Serveur démarré");
    console.log(` http://localhost:${PORT}`);
    console.log("--------------------------------");

});