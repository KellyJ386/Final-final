import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { apiEndpoints } from '../../lib/api';

const incidentTypes = [
  'Slip/Fall',
  'Collision',
  'Equipment Injury',
  'Medical Emergency',
  'Property Damage',
  'Near Miss',
  'Other',
];

const severityLevels = [
  { value: 'minor', label: 'Minor', color: 'text-green-700 bg-green-100' },
  { value: 'moderate', label: 'Moderate', color: 'text-yellow-700 bg-yellow-100' },
  { value: 'serious', label: 'Serious', color: 'text-orange-700 bg-orange-100' },
  { value: 'critical', label: 'Critical', color: 'text-red-700 bg-red-100' },
];

export default function IncidentReport() {
  const navigate = useNavigate();
  const { profile } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    incident_type: '',
    severity: '',
    incident_date: new Date().toISOString().split('T')[0],
    incident_time: new Date().toTimeString().slice(0, 5),
    location: '',
    description: '',
    injured_party_name: '',
    injured_party_age: '',
    injured_party_contact: '',
    witness_name: '',
    witness_contact: '',
    witness_statement: '',
    first_aid_provided: false,
    first_aid_details: '',
    emergency_services_called: false,
    emergency_services_details: '',
    immediate_actions_taken: '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!profile?.organization_id) {
      alert('Unable to submit - no organization found');
      return;
    }

    setIsSubmitting(true);
    try {
      const incidentData = {
        ...formData,
        organization_id: profile.organization_id,
        reported_by: profile.id,
        incident_datetime: `${formData.incident_date}T${formData.incident_time}:00`,
      };

      const response = await apiEndpoints.incidents.create(incidentData);
      alert('Incident report submitted successfully');
      navigate(`/incidents/${response.data.id}`);
    } catch (error: any) {
      console.error('Error submitting incident:', error);
      alert('Failed to submit incident report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Report an Incident</h1>
        <p className="text-sm text-gray-600 mt-1">
          Document accidents, injuries, or safety concerns
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="card p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Basic Information</h2>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="label">Incident Type *</label>
              <select
                name="incident_type"
                value={formData.incident_type}
                onChange={handleChange}
                className="input mt-1"
                required
              >
                <option value="">Select type...</option>
                {incidentTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Severity Level *</label>
              <select
                name="severity"
                value={formData.severity}
                onChange={handleChange}
                className="input mt-1"
                required
              >
                <option value="">Select severity...</option>
                {severityLevels.map((level) => (
                  <option key={level.value} value={level.value}>
                    {level.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="label">Date *</label>
              <input
                type="date"
                name="incident_date"
                value={formData.incident_date}
                onChange={handleChange}
                className="input mt-1"
                required
              />
            </div>

            <div>
              <label className="label">Time *</label>
              <input
                type="time"
                name="incident_time"
                value={formData.incident_time}
                onChange={handleChange}
                className="input mt-1"
                required
              />
            </div>
          </div>

          <div>
            <label className="label">Location *</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="input mt-1"
              placeholder="e.g., Main Rink - Northeast Corner"
              required
            />
          </div>

          <div>
            <label className="label">Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="input mt-1 min-h-[100px]"
              placeholder="Provide a detailed description of what happened..."
              required
            />
          </div>
        </div>

        {/* Injured Party Information */}
        <div className="card p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Injured Party Information
          </h2>

          <div>
            <label className="label">Name</label>
            <input
              type="text"
              name="injured_party_name"
              value={formData.injured_party_name}
              onChange={handleChange}
              className="input mt-1"
              placeholder="Full name (or 'Anonymous' if unknown)"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="label">Age</label>
              <input
                type="number"
                name="injured_party_age"
                value={formData.injured_party_age}
                onChange={handleChange}
                className="input mt-1"
                placeholder="Age (if known)"
              />
            </div>

            <div>
              <label className="label">Contact Information</label>
              <input
                type="text"
                name="injured_party_contact"
                value={formData.injured_party_contact}
                onChange={handleChange}
                className="input mt-1"
                placeholder="Phone or email"
              />
            </div>
          </div>
        </div>

        {/* Witness Information */}
        <div className="card p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Witness Information</h2>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="label">Witness Name</label>
              <input
                type="text"
                name="witness_name"
                value={formData.witness_name}
                onChange={handleChange}
                className="input mt-1"
                placeholder="Full name"
              />
            </div>

            <div>
              <label className="label">Contact Information</label>
              <input
                type="text"
                name="witness_contact"
                value={formData.witness_contact}
                onChange={handleChange}
                className="input mt-1"
                placeholder="Phone or email"
              />
            </div>
          </div>

          <div>
            <label className="label">Witness Statement</label>
            <textarea
              name="witness_statement"
              value={formData.witness_statement}
              onChange={handleChange}
              className="input mt-1 min-h-[100px]"
              placeholder="What did the witness observe?"
            />
          </div>
        </div>

        {/* Response and Actions */}
        <div className="card p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Response and Actions Taken
          </h2>

          <div className="space-y-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="first_aid_provided"
                checked={formData.first_aid_provided}
                onChange={handleChange}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm">First aid was provided</span>
            </label>

            {formData.first_aid_provided && (
              <div>
                <label className="label">First Aid Details</label>
                <textarea
                  name="first_aid_details"
                  value={formData.first_aid_details}
                  onChange={handleChange}
                  className="input mt-1"
                  placeholder="Describe the first aid provided..."
                />
              </div>
            )}
          </div>

          <div className="space-y-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="emergency_services_called"
                checked={formData.emergency_services_called}
                onChange={handleChange}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm">Emergency services were called</span>
            </label>

            {formData.emergency_services_called && (
              <div>
                <label className="label">Emergency Services Details</label>
                <textarea
                  name="emergency_services_details"
                  value={formData.emergency_services_details}
                  onChange={handleChange}
                  className="input mt-1"
                  placeholder="Which services? When did they arrive? What actions did they take?"
                />
              </div>
            )}
          </div>

          <div>
            <label className="label">Immediate Actions Taken</label>
            <textarea
              name="immediate_actions_taken"
              value={formData.immediate_actions_taken}
              onChange={handleChange}
              className="input mt-1 min-h-[100px]"
              placeholder="What actions were taken immediately after the incident?"
            />
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary flex-1 h-12"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Incident Report'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/incidents')}
            className="btn-secondary px-6"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
