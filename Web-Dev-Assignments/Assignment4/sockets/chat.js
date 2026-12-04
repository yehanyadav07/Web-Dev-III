
const jwt = require("jsonwebtoken");

const chat = (io) => {

    io.use((socket, next) => {
        const token = socket.handshake.auth.token;

        if (!token) {
            return next(new Error("Token required"));
        }

        try {
            const user = jwt.verify(token, process.env.JWT_SECRET);
            socket.user = user;
            next();
        } catch (error) {
            next(new Error("Invalid token"));
        }
    });

    io.on("connection", (socket) => {
        console.log("User connected:", socket.user.id);

        socket.on("chatMessage", (message) => {
            io.emit("chatMessage", {
                username: socket.user.id,
                message: message
            });
        });

        socket.on("disconnect", () => {
            console.log("User disconnected");
        });
    });
};

module.exports = chat;