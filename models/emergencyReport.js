const { Schema, model } = require('mongoose');
const emergencyReportSchema = new Schema({
    name: { type: String, required: true },
    phone: { type: String, required: true },
    emergencyType: { type: String, required: true },
    location: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
    },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, default: 'pending' },  // Add the status field
}, { timestamps: true });

const EmergencyReport = model('EmergencyReport', emergencyReportSchema);
module.exports = EmergencyReport;