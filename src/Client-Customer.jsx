import React, { useState } from 'react';
import { X, Calendar, User, CreditCard, ChevronRight, Phone, Mail, MapPin, Info, HelpCircle, LogIn } from 'lucide-react';
import './Client-Customer.css';

// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// API Service Functions
const api = {
  createBooking: async (bookingData) => {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookingData)
    });
    return await response.json();
  }
};

export default function ClientCustomer({ onAdminLogin }) {
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '', email: '', phone: '', age: '', address: '',
    healthIssue: '', symptoms: '', consultationDate: '', consultationTime: '',
    paymentMethod: '', status: 'pending'
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const nextStep = () => {
    if (currentStep === 1 && (!formData.fullName || !formData.email || !formData.phone || !formData.age || !formData.address)) {
      alert("Please fill out all required personal details before proceeding.");
      return;
    }
    if (currentStep === 2 && (!formData.healthIssue || !formData.symptoms || !formData.consultationDate || !formData.consultationTime)) {
      alert("Please fill out all required health and schedule details before proceeding.");
      return;
    }
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleSubmitBooking = async (e) => {
    e.preventDefault();
    if (!formData.paymentMethod) {
      alert("Please select a payment method.");
      return;
    }
    
    try {
      setLoading(true);
      const newBooking = {
        id: Date.now(),
        ...formData,
        createdAt: new Date().toISOString()
      };
      
      const result = await api.createBooking(newBooking);
      
      if (result.success) {
        setShowBookingModal(false);
        setCurrentStep(1);
        setFormData({
          fullName: '', email: '', phone: '', age: '', address: '',
          healthIssue: '', symptoms: '', consultationDate: '', consultationTime: '',
          paymentMethod: '', status: 'pending'
        });
        alert('Booking submitted successfully! Your appointment has been saved to our database. Check your email for confirmation.');
      } else {
        alert('Failed to save booking. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting booking:', error);
      alert('Error submitting booking. Please check if the server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="client-customer-system">
      <div className="landing-page">
        {/* Navbar */}
        <nav className="navbar">
          <div className="nav-content">
            <div className="logo">MedConsult</div>
            <div className="nav-links">
              <button onClick={() => setShowAboutModal(true)} className="nav-button">
                About
              </button>
              <button onClick={() => setShowContactModal(true)} className="nav-button">
                Contact
              </button>
              <button onClick={onAdminLogin} className="admin-link">
                <LogIn size={16} />
                Admin
              </button>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="hero-section">
          <div className="hero-content">
            <h1 className="hero-title">Your Health, Our Priority</h1>
            <p className="hero-subtitle">
              Professional medical consultation at your fingertips. Book your appointment today and get expert care.
              <br/>
              We offer General Consultation, Flexible Scheduling, and Multiple Payment Options.
            </p>
            <button onClick={() => setShowBookingModal(true)} className="cta-button">
              Book Consultation
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* About Modal */}
        {showAboutModal && (
          <div className="modal-overlay" onClick={() => setShowAboutModal(false)}>
            <div className="modal-content info-modal" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setShowAboutModal(false)}>
                <X size={24} />
              </button>
              <div className="modal-header">
                <Info size={40} className="modal-icon" />
                <h2>About MedConsult</h2>
              </div>
              <div className="modal-body">
                <p>MedConsult is dedicated to providing professional medical consultation at your convenience. We utilize a simple, three-step booking system to ensure you receive expert care as quickly as possible.</p>

                <h3>Our Core Services</h3>
                <div className="services-grid-simple">
                  <div className="service-card-simple">
                    <User size={32} />
                    <div>
                      <h4>General Consultation</h4>
                      <p>Comprehensive health assessments and reliable medical advice from certified practitioners.</p>
                    </div>
                  </div>
                  <div className="service-card-simple">
                    <Calendar size={32} />
                    <div>
                      <h4>Flexible Scheduling</h4>
                      <p>Easily book appointments that fit your schedule, including same-day slots where available.</p>
                    </div>
                  </div>
                  <div className="service-card-simple">
                    <CreditCard size={32} />
                    <div>
                      <h4>Multiple Payment Options</h4>
                      <p>Choose your preferred payment: Cash, GCash, PayMaya, Card, or Online Banking.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Contact Modal */}
        {showContactModal && (
          <div className="modal-overlay" onClick={() => setShowContactModal(false)}>
            <div className="modal-content info-modal" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setShowContactModal(false)}>
                <X size={24} />
              </button>
              <div className="modal-header">
                <HelpCircle size={40} className="modal-icon" />
                <h2>Get in Touch</h2>
              </div>
              <div className="modal-body">
                <p>Have questions or need assistance with your booking? Contact our support team directly:</p>

                <div className="contact-info-list">
                  <div className="contact-item">
                    <Phone size={20} />
                    <span><strong>Phone:</strong> +63 123 456 7890</span>
                  </div>
                  <div className="contact-item">
                    <Mail size={20} />
                    <span><strong>Email:</strong> contact@medconsult.com</span>
                  </div>
                  <div className="contact-item">
                    <MapPin size={20} />
                    <span><strong>Location:</strong> Bacolod City, Philippines</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Booking Modal */}
        {showBookingModal && (
          <div className="modal-overlay" onClick={() => setShowBookingModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setShowBookingModal(false)}>
                <X size={24} />
              </button>
              
              <div className="modal-header">
                <h2>Book Your Consultation</h2>
                <div className="step-indicator">
                  <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>1</div>
                  <div className={`step-line ${currentStep >= 2 ? 'active' : ''}`}></div>
                  <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>2</div>
                  <div className={`step-line ${currentStep >= 3 ? 'active' : ''}`}></div>
                  <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>3</div>
                </div>
              </div>

              <form onSubmit={handleSubmitBooking}>
                {currentStep === 1 && (
                  <div className="form-step">
                    <h3><User size={20} /> Personal Details</h3>
                    <div className="form-group"><label>Full Name *</label><input type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} required placeholder="Enter your full name" /></div>
                    <div className="form-group"><label>Email *</label><input type="email" name="email" value={formData.email} onChange={handleInputChange} required placeholder="your.email@example.com" /></div>
                    <div className="form-group"><label>Phone Number *</label><input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} required placeholder="+63 XXX XXX XXXX" /></div>
                    <div className="form-group"><label>Age *</label><input type="number" name="age" value={formData.age} onChange={handleInputChange} required placeholder="Your age" /></div>
                    <div className="form-group"><label>Address *</label><input type="text" name="address" value={formData.address} onChange={handleInputChange} required placeholder="Your complete address" /></div>
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="form-step">
                    <h3><Calendar size={20} /> Health Issues & Schedule</h3>
                    <div className="form-group"><label>Primary Health Concern *</label><input type="text" name="healthIssue" value={formData.healthIssue} onChange={handleInputChange} required placeholder="e.g., Fever, Headache, Check-up" /></div>
                    <div className="form-group"><label>Symptoms & Details *</label><textarea name="symptoms" value={formData.symptoms} onChange={handleInputChange} required rows="4" placeholder="Describe your symptoms in detail..." /></div>
                    <div className="form-group"><label>Preferred Date *</label><input type="date" name="consultationDate" value={formData.consultationDate} onChange={handleInputChange} required min={new Date().toISOString().split('T')[0]} /></div>
                    <div className="form-group"><label>Preferred Time *</label><input type="time" name="consultationTime" value={formData.consultationTime} onChange={handleInputChange} required /></div>
                  </div>
                )}

                {currentStep === 3 && (
                  <div className="form-step">
                    <h3><CreditCard size={20} /> Payment Method</h3>
                    <div className="payment-options">
                      <label className="payment-option"><input type="radio" name="paymentMethod" value="cash" checked={formData.paymentMethod === 'cash'} onChange={handleInputChange} required /><div className="payment-card"><strong>Cash Payment</strong><span>Pay on consultation date</span></div></label>
                      <label className="payment-option"><input type="radio" name="paymentMethod" value="gcash" checked={formData.paymentMethod === 'gcash'} onChange={handleInputChange} /><div className="payment-card"><strong>GCash</strong><span>Online payment via GCash</span></div></label>
                      <label className="payment-option"><input type="radio" name="paymentMethod" value="paymaya" checked={formData.paymentMethod === 'paymaya'} onChange={handleInputChange} /><div className="payment-card"><strong>PayMaya</strong><span>Online payment via PayMaya</span></div></label>
                      <label className="payment-option"><input type="radio" name="paymentMethod" value="card" checked={formData.paymentMethod === 'card'} onChange={handleInputChange} /><div className="payment-card"><strong>Credit/Debit Card</strong><span>Visa, Mastercard, etc.</span></div></label>
                      <label className="payment-option"><input type="radio" name="paymentMethod" value="bank" checked={formData.paymentMethod === 'bank'} onChange={handleInputChange} /><div className="payment-card"><strong>Online Banking</strong><span>Bank transfer or account</span></div></label>
                    </div>
                  </div>
                )}

                <div className="modal-actions">
                  {currentStep > 1 && (
                    <button type="button" onClick={prevStep} className="btn-secondary">
                      Previous
                    </button>
                  )}
                  {currentStep < 3 ? (
                    <button type="button" onClick={nextStep} className="btn-primary">
                      Next
                    </button>
                  ) : (
                    <button type="submit" className="btn-primary" disabled={loading}>
                      {loading ? 'Submitting...' : 'Submit Booking'}
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}