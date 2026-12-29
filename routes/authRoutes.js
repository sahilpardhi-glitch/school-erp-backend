const express = require("express");
const router = express.Router();

const { login } = require("../controllers/authController");

router.post("/login", (req, res, next) => {
    console.log("LOGIN ROUTE HIT");
    next();
}, login);

module.exports = router;