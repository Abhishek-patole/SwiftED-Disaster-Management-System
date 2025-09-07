// authority.js
const express = require('express');
const router = express.Router();
const EmergencyReport = require('../models/emergencyReport');
const {isAuthority} = require("../middlewares/isAuthority");
const nodemailer = require('nodemailer');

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

        if (!report) {
            return res.status(404).send("Report not found");
        }

        // Update the report status to 'accepted'
        report.status = 'accepted';
        await report.save();

        // Send email to the user notifying the acceptance of the emergency report
        const mailOptions = {
            from: 'liveinreality13@gmail.com',
            to: report.email,  // Assuming report contains user's email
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

    } catch (error) {
        console.error('Error accepting report:', error);
        res.status(500).send('Internal Server Error');
    }
});

module.exports = router;
