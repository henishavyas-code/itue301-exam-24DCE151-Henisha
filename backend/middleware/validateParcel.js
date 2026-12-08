const ALLOWED_SERVICE_TYPES = ['standard', 'express'];

function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body || {};

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity must be a non-empty string',
    });
  }

  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg)) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a valid number',
    });
  }

  const resolvedServiceType = serviceType === undefined ? 'standard' : serviceType;
  if (!ALLOWED_SERVICE_TYPES.includes(resolvedServiceType)) {
    return res.status(400).json({
      success: false,
      message: 'serviceType must be standard or express',
    });
  }

  next();
}

module.exports = validateParcel;

