import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Dashboard = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [showPostForm, setShowPostForm] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', content: '' });
  const [loading, setLoading] = useState(true);

  // Fetch all posts from database
  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/posts');
      setPosts(response.data.posts || []);
    } catch (error) {
      console.error('Error fetching posts:', error);
      alert('Error loading posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // Create new post and save to database
  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (newPost.title && newPost.content) {
      try {
        const response = await axios.post('/api/posts', {
          title: newPost.title,
          content: newPost.content,
          author: user.name,
          authorId: user.id
        });

        setPosts([response.data.post, ...posts]);
        setNewPost({ title: '', content: '' });
        setShowPostForm(false);
        alert('Post published successfully!');
      } catch (error) {
        console.error('Error creating post:', error);
        alert('Error publishing post');
      }
    }
  };

  // Delete post from database
  const handleDeletePost = async (postId) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await axios.delete(`/api/posts/${postId}`);
        setPosts(posts.filter(post => post.id !== postId));
        alert('Post deleted successfully');
      } catch (error) {
        console.error('Error deleting post:', error);
        alert('Error deleting post');
      }
    }
  };

  // Format date to readable format
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div style={styles.dashboard}>
      <div style={styles.container}>
        
        {/* Welcome Header */}
        <div style={styles.header}>
          <h1 style={styles.title}>
            Welcome, <span style={styles.userName}>{user?.name}!</span>
          </h1>
          <p style={styles.subtitle}>Share your thoughts with the community</p>
        </div>

        <div style={styles.layout}>
          
          {/* Main Content */}
          <div style={styles.main}>
            
            {/* Blog Posts Section */}
            <div style={styles.section}>
              <div style={styles.sectionHeader}>
                <h2 style={styles.sectionTitle}>Community Posts</h2>
                <button 
                  style={styles.createButton}
                  onClick={() => setShowPostForm(!showPostForm)}
                >
                  + Create New Post
                </button>
              </div>

              {/* Create Post Form */}
              {showPostForm && (
                <div style={styles.postForm}>
                  <h3 style={styles.formTitle}>Create New Post</h3>
                  <form onSubmit={handleCreatePost}>
                    <input
                      type="text"
                      placeholder="Post Title"
                      value={newPost.title}
                      onChange={(e) => setNewPost({...newPost, title: e.target.value})}
                      style={styles.input}
                      required
                    />
                    <textarea
                      placeholder="Write your post content here..."
                      value={newPost.content}
                      onChange={(e) => setNewPost({...newPost, content: e.target.value})}
                      style={styles.textarea}
                      rows="4"
                      required
                    />
                    <div style={styles.formActions}>
                      <button type="submit" style={styles.submitButton}>
                        Publish Post
                      </button>
                      <button 
                        type="button" 
                        style={styles.cancelButton}
                        onClick={() => setShowPostForm(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Posts List */}
              <div style={styles.postsList}>
                {loading ? (
                  <div style={styles.emptyState}>
                    <p>Loading posts...</p>
                  </div>
                ) : posts.length === 0 ? (
                  <div style={styles.emptyState}>
                    <p>No posts yet. Be the first to create a post!</p>
                  </div>
                ) : (
                  posts.map(post => (
                    <div key={post.id} style={styles.postCard}>
                      <div style={styles.postHeader}>
                        <div>
                          <h3 style={styles.postTitle}>{post.title}</h3>
                          <div style={styles.postMeta}>
                            <span style={styles.author}>By {post.author}</span>
                            <span style={styles.date}>{formatDate(post.createdAt)}</span>
                          </div>
                        </div>
                        {user.id === post.authorId && (
                          <button 
                            style={styles.deleteButton}
                            onClick={() => handleDeletePost(post.id)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                      <p style={styles.postContent}>{post.content}</p>
                      <div style={styles.postFooter}>
                        <button style={styles.likeButton}>
                          ❤️ {post.likes || 0} likes
                        </button>
                        <button style={styles.commentButton}>
                          💬 Comment
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div style={styles.sidebar}>
            
            {/* User Info */}
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Your Information</h3>
              <div style={styles.infoList}>
                <div style={styles.infoItem}>
                  <strong>Name:</strong> {user?.name}
                </div>
                <div style={styles.infoItem}>
                  <strong>Email:</strong> {user?.email}
                </div>
                <div style={styles.infoItem}>
                  <strong>Role:</strong> <span style={styles.role}>{user?.role}</span>
                </div>
                <div style={styles.infoItem}>
                  <strong>Your Posts:</strong> {posts.filter(post => post.authorId === user.id).length}
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Community Stats</h3>
              <div style={styles.stats}>
                <div style={styles.stat}>
                  <span style={styles.statNumber}>{posts.length}</span>
                  <span style={styles.statLabel}>Total Posts</span>
                </div>
                <div style={styles.stat}>
                  <span style={styles.statNumber}>
                    {posts.reduce((total, post) => total + (post.likes || 0), 0)}
                  </span>
                  <span style={styles.statLabel}>Total Likes</span>
                </div>
                <div style={styles.stat}>
                  <span style={styles.statNumber}>
                    {new Set(posts.map(post => post.authorId)).size}
                  </span>
                  <span style={styles.statLabel}>Active Users</span>
                </div>
              </div>
            </div>

            {/* Recent Authors */}
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Recent Authors</h3>
              <div style={styles.authorsList}>
                {posts.slice(0, 5).map((post, index) => (
                  <div key={index} style={styles.authorItem}>
                    <span style={styles.authorDot}>👤</span>
                    <span style={styles.authorName}>{post.author}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Styles (same as before with minor additions)
const styles = {
  dashboard: {
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    padding: '2rem 0',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 1rem',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#1f2937',
    margin: '0 0 0.5rem 0',
  },
  userName: {
    color: '#3b82f6',
  },
  subtitle: {
    fontSize: '1.1rem',
    color: '#6b7280',
    margin: '0',
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '2rem',
    alignItems: 'flex-start',
  },
  main: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  sidebar: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  section: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    fontWeight: '600',
    color: '#1f2937',
    margin: '0',
  },
  createButton: {
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  postForm: {
    backgroundColor: '#f8fafc',
    padding: '1.5rem',
    borderRadius: '8px',
    marginBottom: '1.5rem',
    border: '1px solid #e5e7eb',
  },
  formTitle: {
    fontSize: '1.2rem',
    fontWeight: '600',
    margin: '0 0 1rem 0',
    color: '#374151',
  },
  input: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontSize: '1rem',
    marginBottom: '1rem',
    boxSizing: 'border-box',
  },
  textarea: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontSize: '1rem',
    marginBottom: '1rem',
    boxSizing: 'border-box',
    resize: 'vertical',
    fontFamily: 'inherit',
  },
  formActions: {
    display: 'flex',
    gap: '1rem',
  },
  submitButton: {
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '6px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  cancelButton: {
    backgroundColor: '#6b7280',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '6px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  postsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  emptyState: {
    textAlign: 'center',
    padding: '2rem',
    color: '#6b7280',
  },
  postCard: {
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '1.5rem',
    backgroundColor: 'white',
  },
  postHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
  },
  postTitle: {
    fontSize: '1.2rem',
    fontWeight: '600',
    color: '#1f2937',
    margin: '0 0 0.5rem 0',
  },
  postMeta: {
    display: 'flex',
    gap: '1rem',
    fontSize: '0.9rem',
    color: '#6b7280',
  },
  author: {
    fontWeight: '600',
    color: '#3b82f6',
  },
  date: {
    color: '#9ca3af',
  },
  deleteButton: {
    backgroundColor: '#ef4444',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '6px',
    fontSize: '0.8rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  postContent: {
    color: '#4b5563',
    lineHeight: '1.6',
    marginBottom: '1rem',
  },
  postFooter: {
    display: 'flex',
    gap: '1rem',
  },
  likeButton: {
    backgroundColor: 'transparent',
    border: '1px solid #e5e7eb',
    padding: '0.5rem 1rem',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  commentButton: {
    backgroundColor: 'transparent',
    border: '1px solid #e5e7eb',
    padding: '0.5rem 1rem',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  card: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
  },
  cardTitle: {
    fontSize: '1.2rem',
    fontWeight: '600',
    color: '#1f2937',
    margin: '0 0 1rem 0',
  },
  infoList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  infoItem: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0.5rem 0',
    borderBottom: '1px solid #f3f4f6',
  },
  role: {
    backgroundColor: '#dbeafe',
    color: '#1e40af',
    padding: '0.25rem 0.5rem',
    borderRadius: '4px',
    fontSize: '0.8rem',
    fontWeight: '600',
  },
  stats: {
    display: 'flex',
    gap: '1rem',
    flexDirection: 'column',
  },
  stat: {
    textAlign: 'center',
    padding: '1rem',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
  },
  statNumber: {
    display: 'block',
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#3b82f6',
  },
  statLabel: {
    fontSize: '0.9rem',
    color: '#6b7280',
  },
  authorsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  authorItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem 0',
  },
  authorDot: {
    fontSize: '0.8rem',
  },
  authorName: {
    fontSize: '0.9rem',
    color: '#374151',
  },
};

// Add hover effects
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  .create-button:hover {
    background-color: #2563eb;
  }
  
  .submit-button:hover {
    background-color: #059669;
  }
  
  .cancel-button:hover {
    background-color: #4b5563;
  }
  
  .delete-button:hover {
    background-color: #dc2626;
  }
  
  .post-card:hover {
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
    transition: all 0.2s ease;
  }
  
  .like-button:hover, .comment-button:hover {
    background-color: #f3f4f6;
  }
`;

if (typeof document !== 'undefined') {
  document.head.appendChild(styleSheet);
}

export default Dashboard;