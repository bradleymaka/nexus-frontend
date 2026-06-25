import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// ============ AUTH CONTEXT ============
const AuthContext = React.createContext();

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('nexus_token'));

  useEffect(() => {
    if (token) {
      localStorage.setItem('nexus_token', token);
    }
  }, [token]);

  const login = (newToken, userData) => {
    setToken(newToken);
    setUser(userData);
    localStorage.setItem('nexus_token', newToken);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('nexus_token');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  return React.useContext(AuthContext);
}

// ============ SIGNUP PAGE ============
function SignupPage({ onSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, username })
      });
      
      if (!res.ok) throw new Error('Signup failed');
      
      const data = await res.json();
      login(data.token, data.user);
      onSuccess();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-container">
      <h1>Join NEXUS</h1>
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required />
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit">Sign Up</button>
      </form>
      {error && <p className="error">{error}</p>}
    </div>
  );
}

// ============ LOGIN PAGE ============
function LoginPage({ onSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      if (!res.ok) throw new Error('Login failed');
      
      const data = await res.json();
      login(data.token, data.user);
      onSuccess();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-container">
      <h1>Login to NEXUS</h1>
      <form onSubmit={handleSubmit}>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit">Login</button>
      </form>
      {error && <p className="error">{error}</p>}
    </div>
  );
}

// ============ POST LISTING PAGE ============
function PostListingPage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('jobs');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { token } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/api/listings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, description, category, price: parseFloat(price), location })
      });

      if (!res.ok) throw new Error('Failed to post listing');

      setSuccess('Listing posted successfully!');
      setTitle('');
      setDescription('');
      setPrice('');
      setLocation('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="post-container">
      <h2>Post a New Listing</h2>
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="jobs">Jobs</option>
          <option value="services">Services</option>
          <option value="rentals">Rentals</option>
          <option value="goods">Goods for Sale</option>
          <option value="other">Other</option>
        </select>

        <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} required></textarea>
        <input type="number" placeholder="Price (optional)" value={price} onChange={(e) => setPrice(e.target.value)} />
        <input type="text" placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} required />
        
        <button type="submit">Post Listing</button>
      </form>
      {error && <p className="error">{error}</p>}
      {success && <p className="success">{success}</p>}
    </div>
  );
}

// ============ BROWSE LISTINGS PAGE ============
function BrowseListingsPage() {
  const [listings, setListings] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [selectedListing, setSelectedListing] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchListings();
  }, [search, category]);

  const fetchListings = async () => {
    setLoading(true);
    try {
      let url = `${API_URL}/api/listings?limit=20`;
      if (search) url += `&search=${search}`;
      if (category) url += `&category=${category}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch listings');
      const data = await res.json();
      setListings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="browse-container">
      <h2>Browse Listings</h2>
      
      <div className="search-bar">
        <input 
          type="text" 
          placeholder="Search listings..." 
          value={search} 
          onChange={(e) => setSearch(e.target.value)} 
        />
        
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          <option value="jobs">Jobs</option>
          <option value="services">Services</option>
          <option value="rentals">Rentals</option>
          <option value="goods">Goods for Sale</option>
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="listings-grid">
          {listings.map((listing) => (
            <div key={listing.id} className="listing-card" onClick={() => setSelectedListing(listing)}>
              <h3>{listing.title}</h3>
              <p className="category">{listing.category}</p>
              {listing.price && <p className="price">${listing.price}</p>}
              <p className="location">{listing.location}</p>
              <p className="views">{listing.views} views</p>
            </div>
          ))}
        </div>
      )}

      {selectedListing && (
        <ListingDetailModal listing={selectedListing} onClose={() => setSelectedListing(null)} />
      )}
    </div>
  );
}

// ============ LISTING DETAIL MODAL ============
function ListingDetailModal({ listing, onClose }) {
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const { token } = useAuth();

  const handleMessage = async () => {
    if (!message.trim()) return;

    try {
      const res = await fetch(`${API_URL}/api/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          receiver_id: listing.user_id,
          listing_id: listing.id,
          message_text: message
        })
      });

      if (!res.ok) throw new Error('Failed to send message');
      setSent(true);
      setMessage('');
      setTimeout(() => setSent(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>×</button>
        
        <h3>{listing.title}</h3>
        <p className="category">{listing.category}</p>
        {listing.price && <h4>${listing.price}</h4>}
        <p>{listing.description}</p>
        <p className="location">📍 {listing.location}</p>
        <p className="seller">Posted by: <strong>{listing.username}</strong></p>
        
        {token && (
          <div className="message-section">
            <textarea 
              placeholder="Send a message to seller..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            ></textarea>
            <button onClick={handleMessage}>Send Message</button>
            {sent && <p className="success">Message sent!</p>}
          </div>
        )}

        {!token && <p className="info">Login to contact seller</p>}
      </div>
    </div>
  );
}

// ============ MAIN APP ============
export default function App() {
  const [page, setPage] = useState('browse');
  const { user, logout } = useAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [isLogin, setIsLogin] = useState(true);

  const handleAuthSuccess = () => {
    setShowAuth(false);
    setPage('browse');
  };

  if (showAuth) {
    return (
      <div>
        <button onClick={() => setShowAuth(false)} className="back-btn">← Back</button>
        {isLogin ? (
          <>
            <LoginPage onSuccess={handleAuthSuccess} />
            <p>Don't have an account? <button onClick={() => setIsLogin(false)} className="link-btn">Sign up</button></p>
          </>
        ) : (
          <>
            <SignupPage onSuccess={handleAuthSuccess} />
            <p>Already have an account? <button onClick={() => setIsLogin(true)} className="link-btn">Login</button></p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <h1 className="logo">⭐ NEXUS</h1>
        <nav className="nav">
          <button onClick={() => setPage('browse')} className={page === 'browse' ? 'active' : ''}>Browse</button>
          {user && <button onClick={() => setPage('post')} className={page === 'post' ? 'active' : ''}>Post</button>}
          {user && <button onClick={() => setPage('profile')} className={page === 'profile' ? 'active' : ''}>Profile</button>}
          {user ? (
            <>
              <span className="user-name">{user.username}</span>
              <button onClick={() => { logout(); setPage('browse'); }} className="logout-btn">Logout</button>
            </>
          ) : (
            <button onClick={() => setShowAuth(true)} className="login-btn">Login / Sign Up</button>
          )}
        </nav>
      </header>

      <main className="main">
        {page === 'browse' && <BrowseListingsPage />}
        {page === 'post' && user && <PostListingPage />}
        {page === 'profile' && user && <ProfilePage />}
        {!user && page !== 'browse' && <p className="info">Please login first</p>}
      </main>
    </div>
  );
}

// ============ PROFILE PAGE ============
function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="profile-container">
      <h2>{user?.username}'s Profile</h2>
      <p>Email: {user?.email}</p>
      <button className="premium-btn">Upgrade to Premium</button>
      <p className="premium-info">Premium: Featured listings, analytics, verified badge</p>
    </div>
  );
}

// Re-export for index.js
export { AuthProvider };
