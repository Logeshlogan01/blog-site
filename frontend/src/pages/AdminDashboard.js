import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import UserList from '../components/UserList';
import UserDetail from '../components/UserDetail';
import UserForm from '../components/UserForm';
import AdminRegistration from '../components/AdminRegistration';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ state: '', city: '' });
  const [stats, setStats] = useState({ total: 0, admins: 0, users: 0 });
  const [refreshing, setRefreshing] = useState(false);
  const location = useLocation();

  const fetchUsers = useCallback(async () => {
    try {
      setRefreshing(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (filters.state) params.append('state', filters.state);
      if (filters.city) params.append('city', filters.city);

      const response = await axios.get(`/api/users?${params}`);
      setUsers(response.data.users);
      
      // Calculate stats
      const admins = response.data.users.filter(user => user.role === 'admin').length;
      const regularUsers = response.data.users.filter(user => user.role === 'user').length;
      setStats({
        total: response.data.users.length,
        admins,
        users: regularUsers
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      alert('Error fetching users');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [searchTerm, filters.state, filters.city]);

  useEffect(() => {
    if (location.pathname === '/admin') {
      fetchUsers();
    }
  }, [location.pathname, fetchUsers]);

  const handleDelete = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`/api/users/${userId}`);
        fetchUsers();
        alert('User deleted successfully');
      } catch (error) {
        console.error('Error deleting user:', error);
        alert('Error deleting user');
      }
    }
  };

  const handleMakeAdmin = async (userId, userName) => {
    if (window.confirm(`Make "${userName}" an administrator? This user will have full access to the admin panel.`)) {
      try {
        await axios.put(`/api/users/${userId}`, { role: 'admin' });
        alert(`✅ "${userName}" is now an administrator`);
        fetchUsers();
      } catch (error) {
        console.error('Error making user admin:', error);
        alert('Failed to update user role');
      }
    }
  };

  // Navigation items configuration
  const navItems = [
    { path: '/admin', label: '👥 User Management', icon: '📊' },
    { path: '/admin/create-admin', label: '👑 Create Admin', icon: '⭐' }
  ];

  // Stats cards configuration
  const statCards = [
    { label: 'Total Users', value: stats.total, color: '#3b82f6', icon: '👥' },
    { label: 'Administrators', value: stats.admins, color: '#10b981', icon: '🛡️' },
    { label: 'Regular Users', value: stats.users, color: '#8b5cf6', icon: '👤' }
  ];

  return (
    <div style={styles.adminDashboard}>
      <div style={styles.dashboardContainer}>
        
        {/* Header Section */}
        <div style={styles.dashboardHeader}>
          <div style={styles.headerContent}>
            <h1 style={styles.dashboardTitle}>
              <span style={styles.titleIcon}>⚡</span>
              Admin Dashboard
            </h1>
            <p style={styles.dashboardSubtitle}>
              Manage users and oversee system administration
            </p>
          </div>
          <button 
            style={{
              ...styles.refreshBtn,
              ...(refreshing && styles.refreshingBtn)
            }}
            onClick={fetchUsers}
            disabled={refreshing}
          >
            <span style={styles.refreshIcon}>
              {refreshing ? '🔄' : '🔄'}
            </span>
            {refreshing ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>

        <div style={styles.dashboardLayout}>
          
          {/* Sidebar */}
          <div style={styles.sidebar}>
            <div style={styles.sidebarHeader}>
              <h3 style={styles.sidebarTitle}>Admin Navigation</h3>
              <div style={styles.sidebarSubtitle}>Control Panel</div>
            </div>
            
            {/* Navigation */}
            <nav style={styles.sidebarNav}>
              {navItems.map((item) => (
                <Link 
                  key={item.path}
                  to={item.path}
                  style={{
                    ...styles.navItem,
                    ...(location.pathname === item.path && styles.navItemActive)
                  }}
                >
                  <span style={styles.navIcon}>{item.icon}</span>
                  <span style={styles.navLabel}>{item.label}</span>
                  {location.pathname === item.path && (
                    <div style={styles.activeIndicator} />
                  )}
                </Link>
              ))}
            </nav>

            {/* Quick Stats */}
            <div style={styles.sidebarStats}>
              <div style={styles.statsHeader}>
                <span style={styles.statsIcon}>📈</span>
                <span>Quick Statistics</span>
              </div>
              <div style={styles.statsGrid}>
                {statCards.map((stat, index) => (
                  <div key={index} style={styles.statCard}>
                    <div 
                      style={{
                        ...styles.statIcon,
                        backgroundColor: stat.color
                      }}
                    >
                      {stat.icon}
                    </div>
                    <div style={styles.statContent}>
                      <div style={styles.statValue}>{stat.value}</div>
                      <div style={styles.statLabel}>{stat.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Filters Summary */}
            {(searchTerm || filters.state || filters.city) && (
              <div style={styles.filtersSummary}>
                <div style={styles.filtersHeader}>
                  <span style={styles.filterIcon}>🔍</span>
                  <span>Active Filters</span>
                </div>
                <div style={styles.activeFilters}>
                  {searchTerm && (
                    <span style={styles.filterTag}>
                      <span style={styles.filterTagIcon}>🔎</span>
                      Search: "{searchTerm}"
                    </span>
                  )}
                  {filters.state && (
                    <span style={styles.filterTag}>
                      <span style={styles.filterTagIcon}>🗺️</span>
                      State: {filters.state}
                    </span>
                  )}
                  {filters.city && (
                    <span style={styles.filterTag}>
                      <span style={styles.filterTagIcon}>🏙️</span>
                      City: {filters.city}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Main Content Area */}
          <div style={styles.mainContent}>
            <Routes>
              <Route path="/" element={
                <UserList 
                  users={users}
                  loading={loading}
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                  filters={filters}
                  setFilters={setFilters}
                  onDelete={handleDelete}
                  onMakeAdmin={handleMakeAdmin}
                  onRefresh={fetchUsers}
                />
              } />
              <Route path="/users/:id" element={<UserDetail />} />
              <Route path="/users/:id/edit" element={<UserForm onUserUpdated={fetchUsers} />} />
              <Route path="/create-admin" element={<AdminRegistration onAdminCreated={fetchUsers} />} />
            </Routes>
          </div>
        </div>
      </div>
    </div>
  );
};

// Enhanced Styles
const styles = {
  adminDashboard: {
    minHeight: 'calc(100vh - 70px)',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '0',
  },
  dashboardContainer: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '2rem',
  },
  dashboardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    background: 'rgba(255, 255, 255, 0.95)',
    padding: '1.5rem 2rem',
    borderRadius: '20px',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
  },
  headerContent: {
    flex: '1',
  },
  dashboardTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    fontSize: '2.25rem',
    fontWeight: '800',
    background: 'linear-gradient(135deg, #1f2937 0%, #3b82f6 100%)',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    margin: '0 0 0.5rem 0',
  },
  titleIcon: {
    fontSize: '2rem',
  },
  dashboardSubtitle: {
    color: '#6b7280',
    fontSize: '1.1rem',
    margin: '0',
    fontWeight: '500',
  },
  refreshBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.5rem',
    background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)',
  },
  refreshingBtn: {
    opacity: '0.7',
    cursor: 'not-allowed',
    transform: 'scale(0.98)',
  },
  refreshIcon: {
    fontSize: '1.1rem',
  },
  dashboardLayout: {
    display: 'flex',
    gap: '2rem',
    alignItems: 'flex-start',
  },
  sidebar: {
    width: '320px',
    background: 'rgba(255, 255, 255, 0.95)',
    borderRadius: '20px',
    padding: '0',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    overflow: 'hidden',
  },
  sidebarHeader: {
    padding: '1.5rem 1.5rem 1rem',
    borderBottom: '1px solid rgba(243, 244, 246, 0.8)',
  },
  sidebarTitle: {
    margin: '0',
    color: '#1f2937',
    fontSize: '1.5rem',
    fontWeight: '700',
  },
  sidebarSubtitle: {
    color: '#6b7280',
    fontSize: '0.9rem',
    marginTop: '0.25rem',
  },
  sidebarNav: {
    padding: '1rem 0',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '1rem 1.5rem',
    textDecoration: 'none',
    color: '#6b7280',
    position: 'relative',
    transition: 'all 0.3s ease',
    borderLeft: '4px solid transparent',
  },
  navItemActive: {
    background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
    color: '#3b82f6',
    borderLeftColor: '#3b82f6',
    fontWeight: '600',
    transform: 'translateX(4px)',
  },
  navIcon: {
    fontSize: '1.2rem',
  },
  navLabel: {
    flex: '1',
  },
  activeIndicator: {
    position: 'absolute',
    right: '1rem',
    width: '8px',
    height: '8px',
    background: '#3b82f6',
    borderRadius: '50%',
    animation: 'pulse 2s infinite',
  },
  sidebarStats: {
    padding: '1.5rem',
    borderTop: '1px solid rgba(243, 244, 246, 0.8)',
  },
  statsHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '1rem',
    color: '#374151',
    fontWeight: '600',
    fontSize: '1rem',
  },
  statsIcon: {
    fontSize: '1.1rem',
  },
  statsGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  statCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '1.25rem',
    background: 'rgba(248, 250, 252, 0.8)',
    borderRadius: '16px',
    transition: 'all 0.3s ease',
    border: '1px solid rgba(255, 255, 255, 0.5)',
  },
  statIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    fontSize: '1.5rem',
    color: 'white',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
  },
  statContent: {
    flex: '1',
  },
  statValue: {
    fontSize: '1.75rem',
    fontWeight: '800',
    color: '#1f2937',
    lineHeight: '1',
  },
  statLabel: {
    fontSize: '0.875rem',
    color: '#6b7280',
    marginTop: '0.25rem',
    fontWeight: '500',
  },
  filtersSummary: {
    padding: '1.5rem',
    borderTop: '1px solid rgba(243, 244, 246, 0.8)',
    background: 'rgba(254, 243, 199, 0.3)',
  },
  filtersHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '0.75rem',
    color: '#92400e',
    fontWeight: '600',
    fontSize: '0.875rem',
  },
  filterIcon: {
    fontSize: '1rem',
  },
  activeFilters: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  filterTag: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem 0.75rem',
    background: '#fef3c7',
    color: '#92400e',
    borderRadius: '10px',
    fontSize: '0.75rem',
    fontWeight: '500',
    border: '1px solid #fbbf24',
  },
  filterTagIcon: {
    fontSize: '0.8rem',
  },
  mainContent: {
    flex: '1',
    minHeight: '600px',
  },
};

// Add CSS animations
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes pulse {
    0% { opacity: 1; }
    50% { opacity: 0.5; }
    100% { opacity: 1; }
  }
  
  .stat-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  }
  
  .nav-item:hover {
    background: #f8fafc;
    color: #374151;
    border-left-color: #e5e7eb;
    transform: translateX(4px);
  }
  
  .refresh-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
  }
`;

if (typeof document !== 'undefined') {
  document.head.appendChild(styleSheet);
}

export default AdminDashboard;