import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const UserDetail = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const response = await axios.get(`/api/users/${id}`);
      setUser(response.data);
    } catch (error) {
      console.error('Error fetching user:', error);
      alert('Error fetching user details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  if (loading) {
    return <div className="spinner"></div>;
  }

  if (!user) {
    return <div>User not found</div>;
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0 }}>User Details</h1>
        <Link to="/admin" className="btn btn-secondary">
          Back to Users
        </Link>
      </div>

      <div className="grid grid-cols-2" style={{ gap: '2rem' }}>
        <div>
          <h3>Personal Information</h3>
          <div style={{ marginTop: '1rem' }}>
            <p><strong>Name:</strong> {user.name}</p>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Phone:</strong> {user.phone}</p>
            <p><strong>Role:</strong> 
              <span style={{
                padding: '0.25rem 0.5rem',
                borderRadius: '4px',
                fontSize: '0.875rem',
                fontWeight: '500',
                backgroundColor: user.role === 'admin' ? '#ede9fe' : '#f0f9ff',
                color: user.role === 'admin' ? '#6d28d9' : '#0369a1',
                marginLeft: '0.5rem'
              }}>
                {user.role}
              </span>
            </p>
          </div>
        </div>

        <div>
          <h3>Address Information</h3>
          <div style={{ marginTop: '1rem' }}>
            <p><strong>Address:</strong> {user.address}</p>
            <p><strong>City:</strong> {user.city}</p>
            <p><strong>State:</strong> {user.state}</p>
            <p><strong>Pincode:</strong> {user.pincode}</p>
            <p><strong>Country:</strong> {user.country}</p>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
        <Link to={`/admin/users/${user._id}/edit`} className="btn btn-primary">
          Edit User
        </Link>
        <Link to="/admin" className="btn btn-secondary">
          Back to List
        </Link>
      </div>
    </div>
  );
};

export default UserDetail;