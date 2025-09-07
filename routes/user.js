const { Router } = require("express");
const User = require('../models/user');
const EmergencyReport = require("../models/emergencyReport");
const router = Router();

// Render login page
router.get("/login", (req, res) => {
    return res.render("signup");
});

// Render signup page
router.get("/signup", (req, res) => {
    return res.render("signup");
});

// Signup new user or authority
router.post("/signup", async (req, res) => {
    const { name, email, password, phone, role } = req.body;
    
    // Create new user with a role (default to 'USER')
    try {
        await User.create({
            name,
            email,
            password,
            phone,
            role: role.toUpperCase() || 'USER' // Assign role based on form input, default is 'USER'
        });
        return res.redirect("signup");
    } catch (error) {
        console.error("Signup Error:", error);
        return res.render("signup", {
            error: "Error creating user. Try again."
        });
    }
});

// Login user or authority
router.post("/login", async (req, res) => {
    const { email, password } = req.body;
    try {
        const token = await User.matchPasswordAndGenerateToken(email, password);

        const user = await User.findOne({ email });
        console.log("Token:", token);

        // Check the user's role and redirect based on the role
        if (user.role === 'AUTHORITY') {
            // return res.cookie("token", token).redirect("/authority/dashboard"); // Redirect to authority dashboard
            return res.cookie("token", token).redirect("/admin"); // Redirect to authority dashboard
        } else {
            return res.cookie("token", token).redirect("/"); // Redirect to normal user home page
        }

    } catch (error) {
        console.error("Signin Error:", error);
        return res.render("signup", {
            error: "Incorrect Email or Password"
        });
    }
});

// Logout user (clear the token)
router.get("/logout", (req, res) => {
    res.clearCookie("token").redirect("login");
});



// User dashboard or home route (for regular users)
router.get("/", (req, res) => {
    // Regular user home page
    return res.render("home");
});

module.exports = router;
