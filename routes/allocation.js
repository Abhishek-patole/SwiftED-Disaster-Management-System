const express = require('express');
const router = express.Router();
const Resource = require('../models/resource');
const EmergencyReport = require('../models/emergencyReport');
const User = require('../models/user');
const { isAuthority } = require('../middlewares/isAuthority');

module.exports = (io) => {
    // Add new resource
    router.post('/resources', async (req, res) => {
        try {
            const { type, total, available } = req.body;

            // Validate input
            if (!type || !total || !available) {
                return res.status(400).json({ message: 'All fields are required' });
            }

            // Create new resource and save to database
            const newResource = new Resource({
                type,
                total: parseInt(total),
                available: parseInt(available),
            });

            await newResource.save();

            // Emit event for real-time update
            io.emit('resourceAdded', { newResource });

            res.status(201).json({ success: true, message: 'Resource added successfully' });
        } catch (error) {
            console.error('Error adding resource:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    });

    // Allocate Resource to Emergency Report
    router.post('/:resourceId/:reportId', async (req, res) => {
        const { resourceId, reportId } = req.params;

        try {
            const resource = await Resource.findById(resourceId);
            const report = await EmergencyReport.findById(reportId);

            if (!resource || !report) {
                return res.status(404).send('Resource or Emergency Report not found');
            }

            if (resource.available <= 0) {
                return res.status(400).send('No available resources');
            }

            if (resource.allocatedTo) {
                return res.status(400).send('Resource is already allocated');
            }

            // Allocate resource
            resource.available -= 1;
            resource.allocatedTo = report._id;
            await resource.save();

            // Emit event for resource update
            io.emit('resourceUpdated', { resource });

            return res.json({ success: true, message: `Resource allocated to report: ${report._id}` });
        } catch (error) {
            console.error('Error allocating resource:', error);
            return res.status(500).send('Error allocating resource');
        }
    });

    // Deallocate Resource
    router.post('/deallocate/:resourceId', async (req, res) => {
        const { resourceId } = req.params;

    try {
        const resource = await Resource.findById(resourceId);

        if (!resource) {
            return res.status(404).send('Resource not found');
        }

        // Check if the resource is allocated
        if (!resource.allocatedTo) {
            return res.status(400).send('Resource is not currently allocated');
        }

        // Deallocate resource and increase availability
        resource.available += 1; // Increase available count
        resource.allocatedTo = null; // Clear allocation
        await resource.save(); // Save changes

        // Emit event for resource update
        io.emit('resourceUpdated', { resource });

        return res.json({ success: true, message: 'Resource deallocated successfully' });
    } catch (error) {
        console.error('Error deallocating resource:', error);
        return res.status(500).send('Error deallocating resource');
    }
    });

    // Dashboard for Authorities
    router.get('/dashboard', isAuthority, async (req, res) => {
        try {
            const emergencyReports = await EmergencyReport.find().populate('user');
            const resources = await Resource.find();
            const users = await User.find();

            const emergencyReportId = emergencyReports.length ? emergencyReports[0]._id : null;

            return res.render('allocation', { report: emergencyReports, resources, emergencyReportId, users });
        } catch (error) {
            console.error('Error fetching emergency reports:', error);
            return res.status(500).send('Error fetching reports');
        }
    });

    return router;
};
