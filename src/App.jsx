import React, { useState, useEffect } from 'react';
import { X, Calendar, User, CreditCard, Clock, CheckCircle, LogIn, LogOut, ChevronRight, Phone, Mail, MapPin, Menu, Info, HelpCircle, Edit, Trash2, Eye } from 'lucide-react';
import './App.css';

// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// API Service Functions
const api = {
  // Fetch all bookings from database
  getAllBookings: async () => {
    const response = await fetch(`${API_BASE_URL}/bookings`);
    const data = await response.json();
    return data.success ? data.data : [];
  },
  
  // Create new booking in database
  createBooking: async (bookingData) => {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookingData)
    });
    return await response.json();
  },
  
  // Update existing booking in database
  updateBooking: async (id, bookingData) => {
    const response = await fetch(`${API_BASE_URL}/bookings/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookingData)
    });
    return await response.json();
  },
  
  // Update only booking status in database
  updateBookingStatus: async (id, status) => {
    const response = await fetch(`${API_BASE_URL}/bookings/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    return await response.json();
  },
  
  // Delete booking from database
  deleteBooking: async (id) => {
    const response = await fetch(`${API_BASE_URL}/bookings/${id}`, {
      method: 'DELETE'
    });
    return await response.json();
  }
};

// Component for displaying individual booking details
function BookingCard({ booking, updateStatus, onEdit, onDelete, onView }) {
  // Utility function to format date/time
  const formatDateTime = (date, time) => {
    try {
      const parsedDate = new Date(date);
      if (isNaN(parsedDate.getTime())) throw new Error('Invalid Date');

      const dateStr = parsedDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });

      return `${dateStr} at ${time}`;
    } catch (error) {
      console.error('Error formatting date/time:', error);
      return 'Invalid Date/Time';
    }
  };

  return (
    <div className="booking-card">
      <div className="booking-header">
        <span className="booking-id">Booking ID: {booking.id}</span>
        <span className={`status-badge status-${booking.status}`}>
          {booking.status}
        </span>
      </div>
      
      <div className="booking-info">
        <div className="info-row">
          <span className="info-label"><User size={16} /> Patient:</span>
          <span className="info-value"><strong>{booking.fullName}</strong> ({booking.age} yrs)</span>
        </div>
        <div className="info-row">
          <span className="info-label"><Phone size={16} /> Contact:</span>
          <span className="info-value">{booking.phone}</span>
        </div>
        <div className="info-row">
          <span className="info-label"><Calendar size={16} /> Schedule:</span>
          <span className="info-value">{formatDateTime(booking.consultationDate, booking.consultationTime)}</span>
        </div>
        <div className="info-row full-row">
          <span className="info-label"><Info size={16} /> Concern:</span>
          <span className="info-value">{booking.healthIssue}</span>
        </div>
        <div className="info-row full-row">
          <span className="info-label"><CreditCard size={16} /> Payment:</span>
          <span className="info-value">{booking.paymentMethod.toUpperCase()}</span>
        </div>
      </div>
      
      <div className="booking-actions">
        <button 
          className="action-btn btn-view"
          onClick={() => onView(booking)}
        >
          <Eye size={18} /> View
        </button>
        <button 
          className="action-btn btn-edit"
          onClick={() => onEdit(booking)}
        >
          <Edit size={18} /> Edit
        </button>
        {booking.status === 'pending' ? (
          <button 
            className="action-btn btn-complete"
            onClick={() => updateStatus(booking.id, 'completed')}
          >
            <CheckCircle size={18} /> Complete
          </button>
        ) : (
          <button 
            className="action-btn btn-pending"
            onClick={() => updateStatus(booking.id, 'pending')}
          >
            <Clock size={18} /> Revert
          </button>
        )}
        <button 
          className="action-btn btn-delete"
          onClick={() => onDelete(booking.id)}
        >
          <Trash2 size={18} /> Delete
        </button>
      </div>
    </div>
  );
}

// Admin Sidebar Component
function AdminSidebar({ handleLogout, setActiveView, activeView }) {
  return (
    <div className="admin-sidebar">
      <div className="logo-container">
        <div className="logo">MedConsult</div>
      </div>
      <nav className="sidebar-nav">
        <button className={activeView === 'Today' ? 'nav-item active' : 'nav-item'} onClick={() => setActiveView('Today')}>
          <Calendar size={20} /> <span>Today's Appointments</span>
        </button>
        <button className={activeView === 'Pending' ? 'nav-item active' : 'nav-item'} onClick={() => setActiveView('Pending')}>
          <Clock size={20} /> <span>Pending</span>
        </button>
        <button className={activeView === 'Completed' ? 'nav-item active' : 'nav-item'} onClick={() => setActiveView('Completed')}>
          <CheckCircle size={20} /> <span>Completed</span>
        </button>
      </nav>
      <div className="sidebar-footer">
        <button onClick={handleLogout} className="logout-btn">
          <LogOut size={18} /> <span>Logout</span>
        </button>
      </div>
    </div>
  );
}

// Main Component
export default function ConsultationSystem() {
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [adminCredentials, setAdminCredentials] = useState({ username: '', password: '' });
  const [activeView, setActiveView] = useState('Today');

  const [formData, setFormData] = useState({
    fullName: '', email: '', phone: '', age: '', address: '',
    healthIssue: '', symptoms: '', consultationDate: '', consultationTime: '',
    paymentMethod: '', status: 'pending'
  });

  // Load bookings from database on component mount and when admin logs in
  useEffect(() => {
    if (isAdmin) {
      loadBookings();
    }
  }, [isAdmin]);

  // Function to load all bookings from database
  const loadBookings = async () => {
    try {
      setLoading(true);
      const data = await api.getAllBookings();
      setBookings(data);
    } catch (error) {
      console.error('Error loading bookings:', error);
      alert('Failed to load bookings from database. Please check if the server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const nextStep = () => {
    // Basic Step 1 Validation
    if (currentStep === 1 && (!formData.fullName || !formData.email || !formData.phone || !formData.age || !formData.address)) {
      alert("Please fill out all required personal details before proceeding.");
      return;
    }
    // Basic Step 2 Validation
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
      
      // Save to database via API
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

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminCredentials.username === 'admin' && adminCredentials.password === 'admin123') {
      setIsAdmin(true);
      setShowAdminLogin(false);
      setAdminCredentials({ username: '', password: '' });
    } else {
      alert('Invalid credentials. Use username: admin, password: admin123');
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setBookings([]); // Clear bookings on logout
  };

  const updateBookingStatus = async (id, newStatus) => {
    try {
      setLoading(true);
      const result = await api.updateBookingStatus(id, newStatus);
      
      if (result.success) {
        // Reload bookings from database to reflect changes
        await loadBookings();
        alert('Booking status updated successfully in database!');
      } else {
        alert('Failed to update booking status.');
      }
    } catch (error) {
      console.error('Error updating booking status:', error);
      alert('Error updating booking status. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // CRUD Functions
  const handleViewBooking = (booking) => {
    setSelectedBooking(booking);
    setShowViewModal(true);
  };

  const handleEditBooking = (booking) => {
    setSelectedBooking(booking);
    setFormData(booking);
    setShowEditModal(true);
  };

  const handleUpdateBooking = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const result = await api.updateBooking(selectedBooking.id, {
        ...formData,
        id: selectedBooking.id,
        createdAt: selectedBooking.createdAt
      });
      
      if (result.success) {
        // Reload bookings from database
        await loadBookings();
        setShowEditModal(false);
        setSelectedBooking(null);
        setFormData({
          fullName: '', email: '', phone: '', age: '', address: '',
          healthIssue: '', symptoms: '', consultationDate: '', consultationTime: '',
          paymentMethod: '', status: 'pending'
        });
        alert('Booking updated successfully in database!');
      } else {
        alert('Failed to update booking.');
      }
    } catch (error) {
      console.error('Error updating booking:', error);
      alert('Error updating booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBooking = async (id) => {
    if (window.confirm('Are you sure you want to delete this booking? This will permanently remove it from the database. This action cannot be undone.')) {
      try {
        setLoading(true);
        const result = await api.deleteBooking(id);
        
        if (result.success) {
          // Reload bookings from database
          await loadBookings();
          alert('Booking deleted successfully from database!');
        } else {
          alert('Failed to delete booking.');
        }
      } catch (error) {
        console.error('Error deleting booking:', error);
        alert('Error deleting booking. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const getTodayBookings = () => {
    const today = new Date().toISOString().split('T')[0];
    return bookings.filter(b => b.consultationDate === today).sort((a, b) => new Date(a.consultationDate + ' ' + a.consultationTime) - new Date(b.consultationDate + ' ' + b.consultationTime));
  };

  const getPendingBookings = () => {
    return bookings.filter(b => b.status === 'pending').sort((a, b) => new Date(a.consultationDate + ' ' + a.consultationTime) - new Date(b.consultationDate + ' ' + b.consultationTime));
  };

  const getCompletedBookings = () => {
    return bookings.filter(b => b.status === 'completed').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  };

  const renderBookings = () => {
    let list = [];
    let title = '';

    switch (activeView) {
      case 'Today':
        list = getTodayBookings();
        title = "Today's Appointments";
        break;
      case 'Pending':
        list = getPendingBookings();
        title = "Pending Appointments";
        break;
      case 'Completed':
        list = getCompletedBookings();
        title = "Completed Consultations";
        break;
      default:
        list = getTodayBookings();
        title = "Today's Appointments";
    }

    if (loading) {
      return <div className="loading-message">Loading bookings from database...</div>;
    }

    return (
      <div className="bookings-view-container">
        <h2>{title} ({list.length})</h2>
        <div className="bookings-list">
          {list.length > 0 ? (
            list.map(booking => (
              <BookingCard 
                key={booking.id} 
                booking={booking} 
                updateStatus={updateBookingStatus}
                onView={handleViewBooking}
                onEdit={handleEditBooking}
                onDelete={handleDeleteBooking}
              />
            ))
          ) : (
            <p className="no-bookings">No {title.toLowerCase()} found.</p>
          )}
        </div>
      </div>
    );
  };

  // --- Admin Dashboard Layout ---
  if (isAdmin) {
    return (
      <div className="admin-container">
        <AdminSidebar handleLogout={handleLogout} setActiveView={setActiveView} activeView={activeView} />
        
        <div className="admin-main-content">
          <div className="admin-header-main">
            <h1>Admin Dashboard</h1>
            <p className="view-title">Viewing: {activeView} Bookings (Database Connected)</p>
          </div>
          <div className="admin-dashboard-content">
            {renderBookings()}
          </div>
        </div>

        {/* View Booking Modal */}
        {showViewModal && selectedBooking && (
          <div className="modal-overlay" onClick={() => setShowViewModal(false)}>
            <div className="modal-content view-modal" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setShowViewModal(false)}>
                <X size={24} />
              </button>
              <div className="modal-header">
                <h2>Booking Details</h2>
              </div>
              <div className="view-details">
                <div className="detail-section">
                  <h3><User size={20} /> Personal Information</h3>
                  <div className="detail-row"><strong>Full Name:</strong> {selectedBooking.fullName}</div>
                  <div className="detail-row"><strong>Email:</strong> {selectedBooking.email}</div>
                  <div className="detail-row"><strong>Phone:</strong> {selectedBooking.phone}</div>
                  <div className="detail-row"><strong>Age:</strong> {selectedBooking.age} years</div>
                  <div className="detail-row"><strong>Address:</strong> {selectedBooking.address}</div>
                </div>
                <div className="detail-section">
                  <h3><Calendar size={20} /> Health & Schedule</h3>
                  <div className="detail-row"><strong>Health Concern:</strong> {selectedBooking.healthIssue}</div>
                  <div className="detail-row"><strong>Symptoms:</strong> {selectedBooking.symptoms}</div>
                  <div className="detail-row"><strong>Date:</strong> {new Date(selectedBooking.consultationDate).toLocaleDateString()}</div>
                  <div className="detail-row"><strong>Time:</strong> {selectedBooking.consultationTime}</div>
                </div>
                <div className="detail-section">
                  <h3><CreditCard size={20} /> Payment & Status</h3>
                  <div className="detail-row"><strong>Payment Method:</strong> {selectedBooking.paymentMethod.toUpperCase()}</div>
                  <div className="detail-row"><strong>Status:</strong> <span className={`status-badge status-${selectedBooking.status}`}>{selectedBooking.status}</span></div>
                  <div className="detail-row"><strong>Booking ID:</strong> {selectedBooking.id}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit Booking Modal */}
        {showEditModal && selectedBooking && (
          <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
            <div className="modal-content edit-modal" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setShowEditModal(false)}>
                <X size={24} />
              </button>
              <div className="modal-header">
                <h2>Edit Booking</h2>
              </div>
              <form onSubmit={handleUpdateBooking}>
                <div className="form-step">
                  <h3><User size={20} /> Personal Details</h3>
                  <div className="form-group"><label>Full Name *</label><input type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} required /></div>
                  <div className="form-group"><label>Email *</label><input type="email" name="email" value={formData.email} onChange={handleInputChange} required /></div>
                  <div className="form-group"><label>Phone Number *</label><input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} required /></div>
                  <div className="form-group"><label>Age *</label><input type="number" name="age" value={formData.age} onChange={handleInputChange} required /></div>
                  <div className="form-group"><label>Address *</label><input type="text" name="address" value={formData.address} onChange={handleInputChange} required /></div>
                </div>
                <div className="form-step">
                  <h3><Calendar size={20} /> Health & Schedule</h3>
                  <div className="form-group"><label>Primary Health Concern *</label><input type="text" name="healthIssue" value={formData.healthIssue} onChange={handleInputChange} required /></div>
                  <div className="form-group"><label>Symptoms & Details *</label><textarea name="symptoms" value={formData.symptoms} onChange={handleInputChange} required rows="4" /></div>
                  <div className="form-group"><label>Date *</label><input type="date" name="consultationDate" value={formData.consultationDate} onChange={handleInputChange} required /></div>
                  <div className="form-group"><label>Time *</label><input type="time" name="consultationTime" value={formData.consultationTime} onChange={handleInputChange} required /></div>
                </div>
                <div className="form-step">
                  <h3><CreditCard size={20} /> Payment Method</h3>
                  <div className="payment-options">
                    <label className="payment-option"><input type="radio" name="paymentMethod" value="cash" checked={formData.paymentMethod === 'cash'} onChange={handleInputChange} /><div className="payment-card"><strong>Cash</strong></div></label>
                    <label className="payment-option"><input type="radio" name="paymentMethod" value="gcash" checked={formData.paymentMethod === 'gcash'} onChange={handleInputChange} /><div className="payment-card"><strong>GCash</strong></div></label>
                    <label className="payment-option"><input type="radio" name="paymentMethod" value="paymaya" checked={formData.paymentMethod === 'paymaya'} onChange={handleInputChange} /><div className="payment-card"><strong>PayMaya</strong></div></label>
                    <label className="payment-option"><input type="radio" name="paymentMethod" value="card" checked={formData.paymentMethod === 'card'} onChange={handleInputChange} /><div className="payment-card"><strong>Card</strong></div></label>
                    <label className="payment-option"><input type="radio" name="paymentMethod" value="bank" checked={formData.paymentMethod === 'bank'} onChange={handleInputChange} /><div className="payment-card"><strong>Bank</strong></div></label>
                  </div>
                </div>
                <div className="modal-actions">
                  <button type="button" onClick={() => setShowEditModal(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary" disabled={loading}>
                    {loading ? 'Updating...' : 'Update Booking'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }
  // --- End Admin Dashboard Layout ---

  // --- Client Landing Page and Modals ---
  return (
    <div className="consultation-system">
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
              <button onClick={() => setShowAdminLogin(true)} className="admin-link">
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

        {/* Admin Login Modal */}
        {showAdminLogin && (
          <div className="modal-overlay" onClick={() => setShowAdminLogin(false)}>
            <div className="modal-content login-modal" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setShowAdminLogin(false)}>
                <X size={24} />
              </button>
              <div className="login-header">
                <LogIn size={40} />
                <h2>Admin Login</h2>
              </div>
              <form onSubmit={handleAdminLogin}>
                <div className="form-group">
                  <label>Username</label>
                  <input type="text" value={adminCredentials.username} onChange={(e) => setAdminCredentials({...adminCredentials, username: e.target.value})} required placeholder="Enter username" />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input type="password" value={adminCredentials.password} onChange={(e) => setAdminCredentials({...adminCredentials, password: e.target.value})} required placeholder="Enter password" />
                </div>
                <button type="submit" className="btn-primary full-width">
                  Login
                </button>
                <p className="login-hint">Demo: admin / admin123</p>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}