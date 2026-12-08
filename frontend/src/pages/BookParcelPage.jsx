import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubsError, setHubsError] = useState('');

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  useEffect(() => {
    let ignore = false;

    async function fetchHubs() {
      setHubsLoading(true);
      setHubsError('');
      try {
        const res = await fetch(`${API_URL}/api/v1/hubs`);
        if (!res.ok) {
          throw new Error('Unable to load hubs.');
        }
        const data = await res.json();
        const hubList = Array.isArray(data) ? data : data.hubs || [];
        if (!ignore) {
          setHubs(hubList);
        }
      } catch {
        if (!ignore) {
          setHubsError('Unable to load hubs. Please try again.');
        }
      } finally {
        if (!ignore) {
          setHubsLoading(false);
        }
      }
    }

    fetchHubs();
    return () => {
      ignore = true;
    };
  }, []);

  const parsedWeight = Number(weightKg);
  const estimatedCharge =
    weightKg !== '' && Number.isFinite(parsedWeight) && parsedWeight > 0
      ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Unable to book parcel.');
      }

      const createdParcel = data.parcel || data;
      setBookedTrackingId(createdParcel.trackingId || '');
      setOriginHubId('');
      setDestinationCity('');
      setWeightKg('');
      setServiceType('standard');
    } catch (err) {
      setSubmitError(err.message || 'Unable to book parcel. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="container">
      <div className="card">
        <h1>Book a Parcel</h1>

        {hubsError && <div className="alert-error">{hubsError}</div>}
        {submitError && <div className="alert-error">{submitError}</div>}
        {bookedTrackingId && (
          <div className="alert-success">
            Parcel booked successfully. Tracking ID: <strong>{bookedTrackingId}</strong>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="originHubId">Origin Hub</label>
            <select
              id="originHubId"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading}
              required
            >
              <option value="">
                {hubsLoading
                  ? 'Loading hubs...'
                  : hubs.length === 0
                    ? '-- No hubs available --'
                    : '-- Select Origin Hub --'}
              </option>
              {hubs.map((hub) => (
                <option
                  key={hub._id}
                  value={hub._id}
                  disabled={!hub.isOperational}
                >
                  {hub.name} ({hub.city})
                  {!hub.isOperational ? ' - Inactive' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="weightKg">Weight (kg)</label>
            <input
              id="weightKg"
              type="number"
              min="0.1"
              max="30"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="serviceType">Service Type</label>
            <select
              id="serviceType"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express</option>
            </select>
          </div>

          <div className="estimate-box">
            Estimated charge: ₹{estimatedCharge}
          </div>

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Booking...' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </section>
  );
}

