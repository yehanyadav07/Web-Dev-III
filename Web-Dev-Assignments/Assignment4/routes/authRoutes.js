const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");

console.log("Auth Controller:", authController);
console.log("Signup:", typeof authController.signup);
console.log("Login:", typeof authController.login);

router.post("/signup", authController.signup);
router.post("/login", authController.login);

module.exports = router;