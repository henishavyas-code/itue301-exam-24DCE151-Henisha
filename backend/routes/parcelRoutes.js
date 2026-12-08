const express = require('express');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const parcelEvents = require('../events/parcelEvents');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

const router = express.Router();

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function generateTrackingId() {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `SP${Date.now()}${randomDigits}`;
}

router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;

    if (!originHubId) {
      return res.status(400).json({
        success: false,
        message: 'originHubId is required',
      });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub does not exist or is not operational',
      });
    }

    const parcel = new Parcel({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      status: 'booked',
    });

    await parcel.validate();
    parcel.charge = Parcel.calculateCharge(parcel.weightKg, parcel.serviceType);
    await parcel.save();

    try {
      const customer = await Customer.findById(req.user.id).select('email');
      parcelEvents.emit('parcel-booked', {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        email: customer ? customer.email : '',
      });
    } catch (notifyErr) {
      console.error('[NOTIFY] emit preparation error:', notifyErr.message);
    }

    return res.status(201).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you do not own this parcel',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only booked parcels can be cancelled',
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    const { status } = req.body || {};
    const currentIndex = FLOW.indexOf(parcel.status);
    const nextIndex = FLOW.indexOf(status);

    if (currentIndex === -1 || nextIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status transition',
      });
    }

    parcel.status = status;
    await parcel.save();

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;

