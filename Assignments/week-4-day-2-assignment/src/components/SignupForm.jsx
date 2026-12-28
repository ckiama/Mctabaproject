import { useState } from "react";

const INTEREST_OPTIONS = ["Technology", "Business", "Design", "Science"];
const LANGUAGE_OPTIONS = ["English", "Swahili", "Both"];

function StepOne({ data, onChange, onNext }) {
  const isValid =
    data.name.trim() !== "" &&
    data.email.trim() !== "" &&
    data.phone.trim() !== "";

  return (
    <div className="form-step">
      <h3>Personal Info</h3>
      <div className="field">
        <label htmlFor="signup-name">Name</label>
        <input
          id="signup-name"
          type="text"
          placeholder="Amina Wanjiku"
          value={data.name}
          onChange={(e) => onChange({ ...data, name: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor="signup-email">Email</label>
        <input
          id="signup-email"
          type="email"
          placeholder="amina@example.com"
          value={data.email}
          onChange={(e) => onChange({ ...data, email: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor="signup-phone">Phone</label>
        <input
          id="signup-phone"
          type="tel"
          placeholder="+254 712 345 678"
          value={data.phone}
          onChange={(e) => onChange({ ...data, phone: e.target.value })}
        />
      </div>
      <div className="step-actions">
        <button
          type="button"
          className="btn btn-primary"
          disabled={!isValid}
          onClick={onNext}
        >
          Next →
        </button>
      </div>
    </div>
  );
}

function StepTwo({ data, onChange, onBack, onNext }) {
  const toggleInterest = (interest) => {
    const exists = data.interests.includes(interest);
    const updated = exists
      ? data.interests.filter((i) => i !== interest)
      : [...data.interests, interest];
    onChange({ ...data, interests: updated });
  };

  return (
    <div className="form-step">
      <h3>Preferences</h3>
      <div className="field">
        <span className="field-label">Preferred Language</span>
        <div className="options-row">
          {LANGUAGE_OPTIONS.map((lang) => (
            <label key={lang} className="option-label">
              <input
                type="radio"
                name="language"
                value={lang}
                checked={data.language === lang}
                onChange={(e) => onChange({ ...data, language: e.target.value })}
              />
              {lang}
            </label>
          ))}
        </div>
      </div>

      <div className="field">
        <span className="field-label">Interests</span>
        <div className="options-row">
          {INTEREST_OPTIONS.map((interest) => (
            <label key={interest} className="option-label">
              <input
                type="checkbox"
                checked={data.interests.includes(interest)}
                onChange={() => toggleInterest(interest)}
              />
              {interest}
            </label>
          ))}
        </div>
      </div>

      <div className="step-actions">
        <button type="button" className="btn btn-outline" onClick={onBack}>
          ← Back
        </button>
        <button type="button" className="btn btn-primary" onClick={onNext}>
          Next →
        </button>
      </div>
    </div>
  );
}

function StepThree({ data, onBack, onSubmit }) {
  return (
    <div className="form-step">
      <h3>Confirmation</h3>
      <div className="summary-box">
        <p><strong>Name:</strong> {data.name}</p>
        <p><strong>Email:</strong> {data.email}</p>
        <p><strong>Phone:</strong> {data.phone}</p>
        <p><strong>Preferred Language:</strong> {data.language}</p>
        <p>
          <strong>Interests:</strong>{" "}
          {data.interests.length > 0 ? data.interests.join(", ") : "None selected"}
        </p>
      </div>

      <div className="step-actions">
        <button type="button" className="btn btn-outline" onClick={onBack}>
          ← Back
        </button>
        <button type="button" className="btn btn-primary" onClick={onSubmit}>
          Submit
        </button>
      </div>
    </div>
  );
}

// Parent component holding all lifted form state
function SignupForm() {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    language: "English",
    interests: [],
  });

  const handleSubmit = () => {
    console.log("Submitted Signup Form:", formData);
    setSubmitted(true);
  };

  const handleReset = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      language: "English",
      interests: [],
    });
    setStep(1);
    setSubmitted(false);
  };

  if (submitted) {
    return (
      <div className="card signup-card">
        <div className="success-banner">
          <h3>✅ Signup Complete!</h3>
          <p>Welcome aboard, {formData.name}. Your details have been logged.</p>
          <button type="button" className="btn btn-outline" onClick={handleReset}>
            Start Another Signup
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card signup-card">
      <div className="step-indicator">Step {step} of 3</div>
      {step === 1 && (
        <StepOne
          data={formData}
          onChange={setFormData}
          onNext={() => setStep(2)}
        />
      )}
      {step === 2 && (
        <StepTwo
          data={formData}
          onChange={setFormData}
          onBack={() => setStep(1)}
          onNext={() => setStep(3)}
        />
      )}
      {step === 3 && (
        <StepThree
          data={formData}
          onBack={() => setStep(2)}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}

export default SignupForm;
