const { Router } = require("express");
const EmergencyReport = require("../models/emergencyReport"); // Assuming EmergencyReport model exists
const User = require("../models/user");
const nodemailer = require('nodemailer');
const {isAuthority} = require("../middlewares/isAuthority"); // Middleware to check authority role
const router = Router();
const axios = require('axios');

// Authority dashboard to display emergency reports

// router.get('/admin', isAuthority, async (req, res) => {
//     try {
//         const emergencyReports = await EmergencyReport.find().populate('user'); // Populate user details
//         return res.render('authority_dashboard', { report: emergencyReports });
//     } catch (error) {
//         console.error('Error fetching emergency reports:', error);
//         return res.status(500).send('Error fetching reports');
//     }
// })


router.post('/admin/predict', isAuthority, async (req, res) => {
    try {
        const { rainfall } = req.body; // Get rainfall value from the request

        // Call the Flask API to get the prediction
        const response = await axios.post('http://localhost:5000/predict', {
            rainfall: rainfall
        });

        const predictionResult = response.data; // Get the prediction and confidence from Flask

        // Send prediction result back to the client
        res.json(predictionResult);
    } catch (error) {
        console.error('Error fetching prediction:', error);
        res.status(500).send('Error fetching prediction');
    }
});

router.get('/dashboard', isAuthority, async (req, res) => {
    try {
        const emergencyReports = await EmergencyReport.find().populate('user'); // Populate user details
        return res.render('authority_dashboard', { report: emergencyReports });
    } catch (error) {
        console.error('Error fetching emergency reports:', error);
        return res.status(500).send('Error fetching reports');
    }
})
// router.post("/accept/:reportId", isAuthority, async (req, res) => {
//     try {
//         const reportId = req.params.reportId;

//         // Fetch the report by ID
//         const report = await EmergencyReport.findById(reportId);

//         if (!report) {
//             console.log("Report not found");
//             return res.status(404).send("Emergency report not found");
//         }

//         // Fetch the user who created the report
//         const user = await User.findById(report.user);

//         if (!user) {
//             console.log("User not found");
//             return res.status(404).send("User not found");
//         }

//         // Simulate sending a notification or email to the user
//         console.log(`Notification sent to ${user.name}: Your report is accepted. We're coming for help.`);

//         // Optional: Update the report status and save it
//         report.status = 'accepted';  // Make sure the schema supports this field
//         await report.save();

//         return res.redirect("/authority/dashboard");
//     } catch (error) {
//         console.error("Error accepting emergency report:", error);
//         return res.status(500).send("Failed to accept report");
//     }
// });

// Setup nodemailer to send emails
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'liveinreality13@gmail.com',
        pass: 'xilh wnue blfj isnb'
    }
});



// Accept report and send notification to the user
router.post('/accept/:id', isAuthority, async (req, res) => {
    try {
        // Find the emergency report by ID
        const report = await EmergencyReport.findById(req.params.id);
        const emergencyReports = await EmergencyReport.find().populate('user');

        if (!report) {
            return res.status(404).send("Report not found");
        }

        // Update the report status to 'accepted'
        report.status = 'accepted';
        await report.save();

        // Send email to the user notifying the acceptance of the emergency report
        const mailOptions = {
            from: 'liveinreality13@gmail.com',
            to: "coderphoenixtype1@gmail.com",  // Assuming report contains user's email
            subject: 'Emergency Report Accepted',
            text: `
                Dear ${report.name},

                Your emergency report has been accepted by the authorities.
                We are on our way to help.

                Authority Contact: 123-456-7890
                Emergency Type: ${report.emergencyType}
                Location: Lat: ${report.location.lat}, Lng: ${report.location.lng}

                Please follow these safety measures:
                1. Stay calm and avoid hazardous areas.
                2. Move to a safer place if possible.
                3. Await the arrival of the emergency team.

                Help is on the way!
            `
        };

        // Send the email
        transporter.sendMail(mailOptions, function (error, info) {
            if (error) {
                console.log('Error sending email:', error);
                return res.status(500).send("Failed to send email");
            } else {
                console.log('Email sent:', info.response);
                return res.redirect('/authority/dashboard');
            }
        });

        return res.render('direction', { report : emergencyReports});                           

    } catch (error) {
        console.error('Error accepting report:', error);
        res.status(500).send('Internal Server Error');
    }
});

module.exports = router;
