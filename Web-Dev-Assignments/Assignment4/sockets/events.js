const EventEmitter = require("events");

const eventEmitter = new EventEmitter();

eventEmitter.on("userSignup", (username) => {
    console.log("New user registered:", username);
});

eventEmitter.on("userLogin", (email) => {
    console.log("User logged in:", email);
});

module.exports = eventEmitter;