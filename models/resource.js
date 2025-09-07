const { Schema, model } = require('mongoose');

const resourceSchema = new Schema({
    type: { type: String, required: true },         // Type of resource (e.g., Ambulance)
    total: { type: Number, required: true },        // Total number of resources
    available: { type: Number, required: true },    // Available resources
    allocatedTo: { type: Schema.Types.ObjectId, ref: 'emergencyReport', default: null },  // Reference to EmergencyReport
}, { timestamps: true });

const Resource = model('Resource', resourceSchema);
module.exports = Resource;
