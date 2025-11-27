import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const UserProfile = () => {
  const { user } = useAuth();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUserData = useCallback(async () => {
    try {
      const response = await axios.get(`/api/users/${user.id}`);
      setUserData(response.data);
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, [user, fetchUserData]);

  if (loading) {
    return <div className="spinner"></div>;
  }

  if (!userData) {
    return <div>User not found</div>;
  }

  return (
    <div style={{ maxWidth: '800px', margin: '2rem auto', padding: '0 1rem' }}>
      <div className="card">
        <h1>Your Profile</h1>
        
        <div className="grid grid-cols-2" style={{ gap: '2rem', marginTop: '1.5rem' }}>
          <div>
            <h3>Personal Information</h3>
            <div style={{ marginTop: '1rem' }}>
              <p><strong>Name:</strong> {userData.name}</p>
              <p><strong>Email:</strong> {userData.email}</p>
              <p><strong>Phone:</strong> {userData.phone}</p>
              <p><strong>Role:</strong> {userData.role}</p>
            </div>
          </div>

          <div>
            <h3>Address Information</h3>
            <div style={{ marginTop: '1rem' }}>
              <p><strong>Address:</strong> {userData.address}</p>
              <p><strong>City:</strong> {userData.city}</p>
              <p><strong>State:</strong> {userData.state}</p>
              <p><strong>Pincode:</strong> {userData.pincode}</p>
              <p><strong>Country:</strong> {userData.country}</p>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#f0f9ff', borderRadius: '4px' }}>
          <p><strong>Member since:</strong> {new Date(userData.createdAt).toLocaleDateString()}</p>
          <p><strong>Last updated:</strong> {new Date(userData.updatedAt).toLocaleDateString()}</p>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;