const express = require('express');
const path = require('path');
const userRoute = require("./routes/user");
const reportRoute = require("./routes/email");
const authorityRoute = require("./routes/emergencyReport");
const allocationRoutes = require('./routes/allocation'); // Move this here
const axios = require('axios');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const { checkForAuthenticationCookie,validateToken } = require('./middlewares/authentication');
const User = require("./models/user");

const app = express();
const PORT = 8001;

// Create HTTP server using the Express app
const server = app.listen(PORT, () => console.log(`Server started at PORT: ${PORT}`));

// Create a new Socket.io server using the HTTP server
const io = new Server(server);

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/try')
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.error("MongoDB connection error:", err));

mongoose.set('strictPopulate', false);

// Socket.io event handling
io.on('connection', (socket) => {
    console.log('A user connected');

    socket.on('disconnect', () => {
        console.log('A user disconnected');
    });
});

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.resolve("./views"));

// Middleware setup
app.use(express.urlencoded({ extended: false }));
app.use(express.static('public'));
app.use(cookieParser());
app.use(checkForAuthenticationCookie("token"));

// Define routes
app.use("/user", userRoute);
app.use("/report", reportRoute);
app.use("/allocate", allocationRoutes(io)); // Pass io instance to allocation routes
app.use("/authority", authorityRoute); // Uncomment if this route is implemented

// Home route
app.get("/", (req, res) => {
    res.render("home", {
        user: req.user // Assuming req.user is populated after authentication
    });
});

app.get('/report-form', (req, res) => {
  // Check if the user information is available in req.user
  console.log('User info:', req.user); // <-- Add this line to debug

  const { emergencyType } = req.query;

  if (!req.user) {
    return res.status(401).send('User not authenticated');
  }

  const { name } = req.user; // Extract name from req.user
  const phone = '123-456-7890'; // Static phone number for now

  res.render('reportForm', {
    name, 
    phone, 
    emergencyType
  });
});

// Map route
app.get('/map', (req, res) => {
    res.render('direction'); // Ensure this view exists
});

// Additional routes
app.get('/education', (req, res) => res.render('puzzles'));
app.get('/community', (req, res) => res.render('community'));
app.get('/admin', (req, res) => res.render('admin'));
app.get('/training', (req, res) => res.render('training'));
app.get('/analytic', (req, res) => res.render('analytic'));
app.get('/home1', (req, res) => res.render('home1'));
app.get('/allocation', (req, res) => res.render('allocation'));
// Profile Route (Protected)
app.get("/profile",  async (req, res) => {
  try {
    // req.user will be set by validateToken (decoded from JWT)
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).send("User not found");
    }

    res.render("profile", { user }); // Pass user to EJS
  } catch (err) {
    console.error("Profile Error:", err);
    res.status(500).send("Internal Server Error");
  }
});


