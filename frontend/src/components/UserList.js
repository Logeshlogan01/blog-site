import React from 'react';
import { Link } from 'react-router-dom';

const UserList = ({ 
  users, 
  loading, 
  searchTerm, 
  setSearchTerm, 
  filters, 
  setFilters, 
  onDelete, 
  onMakeAdmin,
  onRefresh 
}) => {
  if (loading) {
    return <div className="spinner"></div>;
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0 }}>User Management</h1>
        <button
          onClick={onRefresh}
          className="btn btn-primary"
        >
          Refresh
        </button>
      </div>

      {/* Search and Filters */}
      <div className="grid grid-cols-3" style={{ gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="form-group" style={{ margin: 0 }}>
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%' }}
          />
        </div>
        <div className="form-group" style={{ margin: 0 }}>
          <input
            type="text"
            placeholder="Filter by state..."
            value={filters.state}
            onChange={(e) => setFilters({ ...filters, state: e.target.value })}
            style={{ width: '100%' }}
          />
        </div>
        <div className="form-group" style={{ margin: 0 }}>
          <input
            type="text"
            placeholder="Filter by city..."
            value={filters.city}
            onChange={(e) => setFilters({ ...filters, city: e.target.value })}
            style={{ width: '100%' }}
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>City</th>
              <th>State</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.phone}</td>
                <td>{user.city}</td>
                <td>{user.state}</td>
                <td>
                  <span style={{
                    padding: '0.25rem 0.5rem',
                    borderRadius: '4px',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    backgroundColor: user.role === 'admin' ? '#ede9fe' : '#f0f9ff',
                    color: user.role === 'admin' ? '#6d28d9' : '#0369a1'
                  }}>
                    {user.role}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <Link
                      to={`/admin/users/${user._id}`}
                      className="btn btn-secondary"
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                    >
                      View
                    </Link>
                    <Link
                      to={`/admin/users/${user._id}/edit`}
                      className="btn btn-primary"
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                    >
                      Edit
                    </Link>
                    
                    {/* Make Admin Button - Only show for non-admin users */}
                    {user.role !== 'admin' && (
                      <button
                        onClick={() => onMakeAdmin(user._id, user.name)}
                        className="btn btn-warning"
                        style={{ 
                          padding: '0.25rem 0.5rem', 
                          fontSize: '0.875rem',
                          backgroundColor: '#f59e0b',
                          border: '1px solid #f59e0b',
                          color: 'white'
                        }}
                        title="Promote to Administrator"
                      >
                        Make Admin
                      </button>
                    )}
                    
                    <button
                      onClick={() => onDelete(user._id)}
                      className="btn btn-danger"
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {users.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
            No users found
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div style={{ 
        marginTop: '1.5rem', 
        padding: '1rem', 
        backgroundColor: '#f8fafc', 
        borderRadius: '8px',
        border: '1px solid #e2e8f0'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3b82f6' }}>
              {users.length}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#64748b' }}>Total Users</div>
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#8b5cf6' }}>
              {users.filter(user => user.role === 'admin').length}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#64748b' }}>Admins</div>
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#10b981' }}>
              {users.filter(user => user.role === 'user').length}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#64748b' }}>Regular Users</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserList;