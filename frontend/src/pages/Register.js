import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    state: '',
    city: '',
    pincode: '',
    country: 'India',
    role: 'user', // Default role
    superKey: '' // For admin registration
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState({});
  const [showSuperKey, setShowSuperKey] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // If role is changed to admin, show superkey field
    if (name === 'role') {
      setShowSuperKey(value === 'admin');
      if (value === 'user') {
        setFormData(prev => ({ ...prev, superKey: '' }));
      }
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await register(formData);
      
      if (result.success) {
        // Redirect based on role
        if (formData.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(result.message || 'Registration failed. Please try again.');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      console.error('Registration error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Simple client-side validation
  const isFormValid = () => {
    const basicValid = (
      formData.name.trim() &&
      formData.email.trim() &&
      formData.password.length >= 6 &&
      formData.phone.trim() &&
      formData.address.trim() &&
      formData.city.trim() &&
      formData.state.trim() &&
      formData.pincode.trim()
    );

    // If registering as admin, superKey is required
    if (formData.role === 'admin') {
      return basicValid && formData.superKey.trim();
    }

    return basicValid;
  };

  return (
    <div className="form-container">
      <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Create Your Account</h2>
      
      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="name">Full Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            onBlur={handleBlur}
            required
            minLength="2"
            placeholder="Enter your full name"
          />
          {touched.name && !formData.name.trim() && (
            <small style={{ color: '#ef4444', fontSize: '0.875rem' }}>
              Name is required
            </small>
          )}
        </div>
        
        <div className="form-group">
          <label htmlFor="email">Email *</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            required
            placeholder="Enter your email address"
          />
          {touched.email && !formData.email.trim() && (
            <small style={{ color: '#ef4444', fontSize: '0.875rem' }}>
              Valid email is required
            </small>
          )}
        </div>
        
        <div className="form-group">
          <label htmlFor="password">Password *</label>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            onBlur={handleBlur}
            required
            minLength="6"
            placeholder="Enter at least 6 characters"
          />
          {touched.password && formData.password.length < 6 && (
            <small style={{ color: '#ef4444', fontSize: '0.875rem' }}>
              Password must be at least 6 characters
            </small>
          )}
        </div>
        
        <div className="form-group">
          <label htmlFor="phone">Phone Number *</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            onBlur={handleBlur}
            required
            placeholder="Enter your phone number"
          />
          {touched.phone && !formData.phone.trim() && (
            <small style={{ color: '#ef4444', fontSize: '0.875rem' }}>
              Phone number is required
            </small>
          )}
        </div>
        
        <div className="form-group">
          <label htmlFor="address">Address *</label>
          <input
            type="text"
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            onBlur={handleBlur}
            required
            placeholder="Enter your full address"
          />
          {touched.address && !formData.address.trim() && (
            <small style={{ color: '#ef4444', fontSize: '0.875rem' }}>
              Address is required
            </small>
          )}
        </div>
        
        <div className="grid grid-cols-2">
          <div className="form-group">
            <label htmlFor="city">City *</label>
            <input
              type="text"
              id="city"
              name="city"
              value={formData.city}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              placeholder="Enter your city"
            />
            {touched.city && !formData.city.trim() && (
              <small style={{ color: '#ef4444', fontSize: '0.875rem' }}>
                City is required
              </small>
            )}
          </div>
          
          <div className="form-group">
            <label htmlFor="state">State *</label>
            <input
              type="text"
              id="state"
              name="state"
              value={formData.state}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              placeholder="Enter your state"
            />
            {touched.state && !formData.state.trim() && (
              <small style={{ color: '#ef4444', fontSize: '0.875rem' }}>
                State is required
              </small>
            )}
          </div>
        </div>
        
        <div className="grid grid-cols-2">
          <div className="form-group">
            <label htmlFor="pincode">Pincode *</label>
            <input
              type="text"
              id="pincode"
              name="pincode"
              value={formData.pincode}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              placeholder="Enter pincode"
            />
            {touched.pincode && !formData.pincode.trim() && (
              <small style={{ color: '#ef4444', fontSize: '0.875rem' }}>
                Pincode is required
              </small>
            )}
          </div>
          
          <div className="form-group">
            <label htmlFor="country">Country *</label>
            <input
              type="text"
              id="country"
              name="country"
              value={formData.country}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              placeholder="Enter your country"
            />
          </div>
        </div>

        {/* Role Selection */}
        <div className="form-group">
          <label htmlFor="role">Account Type *</label>
          <select
            id="role"
            name="role"
            value={formData.role}
            onChange={handleChange}
            onBlur={handleBlur}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              fontSize: '1rem',
              backgroundColor: 'white'
            }}
          >
            <option value="user">Regular User</option>
            <option value="admin">Administrator</option>
          </select>
          <small style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: '0.25rem', display: 'block' }}>
            {formData.role === 'admin' 
              ? 'Administrators have access to admin panel and user management'
              : 'Regular users can create posts and interact with content'
            }
          </small>
        </div>

        {/* Super Key Field (only shown for admin registration) */}
        {showSuperKey && (
          <div className="form-group">
            <label htmlFor="superKey">
              Super Key * 
              <span style={{ 
                fontSize: '0.75rem', 
                color: '#6b7280', 
                marginLeft: '0.5rem',
                fontWeight: 'normal'
              }}>
                (Required for admin registration)
              </span>
            </label>
            <input
              type="password"
              id="superKey"
              name="superKey"
              value={formData.superKey}
              onChange={handleChange}
              onBlur={handleBlur}
              required={showSuperKey}
              placeholder="Enter super key provided by system administrator"
              style={{
                borderColor: formData.superKey ? '#10b981' : '#d1d5db'
              }}
            />
            {touched.superKey && !formData.superKey.trim() && (
              <small style={{ color: '#ef4444', fontSize: '0.875rem' }}>
                Super key is required for admin registration
              </small>
            )}
            <small style={{ color: '#6b7280', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>
              🔒 Contact system administrator to get the super key for admin access
            </small>
          </div>
        )}
        
        <button 
          type="submit" 
          className="btn btn-primary"
          disabled={loading || !isFormValid()}
          style={{ 
            width: '100%',
            backgroundColor: formData.role === 'admin' ? '#dc2626' : '#3b82f6',
            borderColor: formData.role === 'admin' ? '#dc2626' : '#3b82f6'
          }}
        >
          {loading ? (
            <>
              <span className="spinner-small"></span>
              {formData.role === 'admin' ? 'Creating Admin Account...' : 'Creating Account...'}
            </>
          ) : (
            formData.role === 'admin' ? 'Register as Administrator' : 'Register as User'
          )}
        </button>
      </form>
      
      <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
        <p>
          Already have an account?{' '}
          <Link 
            to="/login" 
            style={{ color: '#3b82f6', textDecoration: 'none' }}
            onMouseOver={(e) => e.target.style.textDecoration = 'underline'}
            onMouseOut={(e) => e.target.style.textDecoration = 'none'}
          >
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;