const parcelEvents = require('../events/parcelEvents');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

parcelEvents.on('parcel-booked', async (payload) => {
  try {
    const { trackingId, destinationCity, email } = payload || {};
    if (!trackingId || !destinationCity) {
      throw new Error('Missing trackingId or destinationCity for notification');
    }

    console.log(
      `[NOTIFY] start ${new Date().toISOString()} - trackingId=${trackingId} destination=${destinationCity} email=${email || 'N/A'}`
    );

    await delay(2000);

    console.log(
      `[NOTIFY] done ${new Date().toISOString()} - trackingId=${trackingId}`
    );
  } catch (err) {
    console.error(`[NOTIFY] error ${new Date().toISOString()}:`, err.message);
  }
});

parcelEvents.on('error', (err) => {
  console.error(`[NOTIFY] emitter error ${new Date().toISOString()}:`, err.message);
});

