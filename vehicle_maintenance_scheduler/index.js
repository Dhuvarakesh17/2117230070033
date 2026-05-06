require('dotenv').config();
const express = require('express');
const Logger = require('./logger');
const VehicleScheduler = require('./scheduler');
const PriorityInbox = require('./priorityInbox');

const app = express();
app.use(express.json());

const logger = new Logger({
  testServerUrl: 'http://20.207.122.201',
  authToken: process.env.LOG_TOKEN,
  enableConsoleLog: true,
});

const scheduler = new VehicleScheduler(logger);
const inbox = new PriorityInbox(logger);

app.get('/', async (req, res) => {
  await logger.info('backend', 'api', 'Root endpoint called');
  res.json({
    success: true,
    message: 'Vehicle Maintenance Scheduler & Priority Inbox API',
    endpoints: {
      scheduler: '/scheduler/test',
      inbox: '/scheduler/priority-inbox',
    },
  });
});

app.get('/scheduler/test', async (req, res) => {
  try {
    await logger.info('backend', 'api', 'Scheduler test endpoint called');

    const mechanicHours = parseInt(req.query.hours) || 60;
    const result = await scheduler.scheduleVehicles(mechanicHours);

    await logger.info('backend', 'api', 'Scheduler returned results', {
      selectedCount: result.selectedVehicles.length,
      totalImpact: result.totalImpact,
    });

    res.json({
      success: true,
      data: {
        scheduling_result: result,
        mechanic_hours: mechanicHours,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    await logger.error('backend', 'api', `Scheduler error: ${error.message}`);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/scheduler/priority-inbox', async (req, res) => {
  try {
    await logger.info('backend', 'api', 'Priority inbox endpoint called');

    const limit = parseInt(req.query.limit) || 10;
    const notifications = await inbox.getTopNotifications(limit);

    await logger.info('backend', 'api', 'Priority inbox returned results', {
      count: notifications.length,
    });

    res.json({
      success: true,
      data: {
        notifications,
        count: notifications.length,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    await logger.error('backend', 'api', `Inbox error: ${error.message}`);
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  logger.info('backend', 'server', `Server started on port ${PORT}`);
});
