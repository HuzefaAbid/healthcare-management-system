const EventEmitter = require("eventemitter3");
const axios = require("axios");

class AppointmentEventEmitter extends EventEmitter {}

const eventEmitter = new AppointmentEventEmitter();

// Listen to appointment events and notify the notification service
eventEmitter.on("appointment:created", async (data) => {
  try {
    console.log("Event emitted: appointment:created", data);

    // Send event to notification service
    await axios.post(
      `${process.env.NOTIFICATION_SERVICE_URL}/api/notifications/appointment-created`,
      data
    );
  } catch (error) {
    console.error("Error sending appointment created event:", error.message);
  }
});

eventEmitter.on("appointment:approved", async (data) => {
  try {
    console.log("Event emitted: appointment:approved", data);

    // Send event to notification service
    await axios.post(
      `${process.env.NOTIFICATION_SERVICE_URL}/api/notifications/appointment-approved`,
      data
    );
  } catch (error) {
    console.error("Error sending appointment approved event:", error.message);
  }
});

eventEmitter.on("appointment:rejected", async (data) => {
  try {
    console.log("Event emitted: appointment:rejected", data);

    // Send event to notification service
    await axios.post(
      `${process.env.NOTIFICATION_SERVICE_URL}/api/notifications/appointment-rejected`,
      data
    );
  } catch (error) {
    console.error("Error sending appointment rejected event:", error.message);
  }
});

eventEmitter.on("appointment:completed", async (data) => {
  try {
    console.log("Event emitted: appointment:completed", data);

    // Send event to notification service
    await axios.post(
      `${process.env.NOTIFICATION_SERVICE_URL}/api/notifications/appointment-completed`,
      data
    );
  } catch (error) {
    console.error("Error sending appointment completed event:", error.message);
  }
});

module.exports = eventEmitter;
