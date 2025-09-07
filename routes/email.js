const {Router} = require("express")
const nodemailer = require('nodemailer');
const EmergencyReport = require('../models/emergencyReport'); // Import the EmergencyReport model


const router = Router();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: "coderphoenixtype1@gmail.com",
      pass: "hrjl sduq ykcq ectg",
    },
  });

  

  router.post('/submit-report', async (req, res) => {
    const { name, phone, emergencyType, location } = req.body;
    
    // Assuming req.user contains the user's ID (from token or session)
    const userId = req.user._id;  // Ensure user ID is available here
    
    try {
        const lat = parseFloat(location.split(", ")[0].split(": ")[1].trim());
        const lng = parseFloat(location.split(", ")[1].split(": ")[1].trim());

        if (isNaN(lat) || isNaN(lng)) {
            return res.status(400).json({ success: false, error: 'Invalid latitude or longitude.' });
        }

        const newReport = new EmergencyReport({
            name,
            phone,
            emergencyType,
            location: { lat, lng },
            user: userId  // Store user ID in the report
        });

        await newReport.save();

        // Construct the message for the authorities
        const message = `
        Emergency Reported:
        - Name: ${name}
        - Phone: ${phone}
        - Emergency Type: ${emergencyType.toUpperCase()}
        - Location: lat: ${lat}, lng: ${lng}
        `;

        // Email Notification (Using Nodemailer)
        transporter.sendMail({
            from: 'coderphoenixtype1@gmail.com',
            to: 'liveinreality13@gmail.com',
            subject: `${emergencyType.toUpperCase()} Emergency Report`,
            text: message,
        }, (error, info) => {
            if (error) {
                console.error('Error sending email:', error);
                return res.status(500).json({ success: false, error: 'Failed to notify authority via email.' });
            } else {
                console.log('Email sent:', info.response);
                return res.render('confirmation');
            }
        });
    } catch (error) {
        console.error('Error processing report submission:', error);
        return res.status(500).json({ success: false, error: 'Failed to submit emergency report.' });
    }
});


module.exports = router;


