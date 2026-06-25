import React, { useState, useContext, createContext } from 'react';
import './App.css';

const AuthContext = createContext();

export function App() {
  const [authToken, setAuthToken] = useState(localStorage.getItem('authToken') || null);
  const [userId, setUserId] = useState(localStorage.getItem('userId') || null);

  const login = (token, id) => {
    setAuthToken(token);
    setUserId(id);
    localStorage.setItem('authToken', token);
    localStorage.setItem('userId', id);
  };

  const logout = () => {
    setAuthToken(null);
    setUserId(null);
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
  };

  const [currentPage, setCurrentPage] = useState(authToken ? 'browse' : 'login');
  const [listings, setListings] = useState([]);
  const [selectedListing, setSelectedListing] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [userProfile, setUserProfile] = useState(null);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  const handleLogin = async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/api/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        login(data.token, data.userId);
        setCurrentPage('browse');
      } else {
        alert(data.message || 'Login failed');
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleSignup = async (email, password, name) => {
    try {
      const res = await fetch(`${API_URL}/api/users/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      });
      const data = await res.json();
      if (res.ok) {
        login(data.token, data.userId);
        setCurrentPage('browse');
      } else {
        alert(data.message || 'Signup failed');
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handlePostListing = async (title, description, category, price) => {
    try {
      const res = await fetch(`${API_URL}/api/listings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ title, description, category, price })
      });
      if (res.ok) {
        alert('Listing posted!');
        setCurrentPage('browse');
      } else {
        alert('Failed to post listing');
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleBrowseListings = async () => {
    try {
      let url = `${API_URL}/api/listings`;
      if (searchQuery) url += `?search=${searchQuery}`;
      if (categoryFilter && categoryFilter !== 'all') url += `&category=${categoryFilter}`;

      const res = await fetch(url);
      const data = await res.json();
      setListings(data);
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleSendMessage = async (receiverId, message) => {
    try {
      const res = await fetch(`${API_URL}/api/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ receiverId, message })
      });
      if (res.ok) {
        alert('Message sent!');
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleUpgradePremium = async () => {
    try {
      const res = await fetch(`${API_URL}/api/users/upgrade-premium`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (res.ok) {
        alert('Premium activated!');
        setUserProfile({ ...userProfile, isPremium: true });
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  return (
    <AuthContext.Provider value={{ authToken, userId, login, logout }}>
      <div className="app">
        <header className="navbar">
          <h1>NEXUS</h1>
          {authToken && (
            <nav>
              <button onClick={() => setCurrentPage('browse')}>Browse</button>
              <button onClick={() => setCurrentPage('post')}>Post Listing</button>
              <button onClick={() => setCurrentPage('profile')}>Profile</button>
              <button onClick={() => { logout(); setCurrentPage('login'); }}>Logout</button>
            </nav>
          )}
        </header>

        <main className="container">
          {!authToken && currentPage === 'login' && (
            <LoginPage onLogin={handleLogin} onSwitchSignup={() => setCurrentPage('signup')} />
          )}
          {!authToken && currentPage === 'signup' && (
            <SignupPage onSignup={handleSignup} onSwitchLogin={() => setCurrentPage('login')} />
          )}
          {authToken && currentPage === 'browse' && (
            <BrowseListingsPage
              listings={listings}
              onBrowse={handleBrowseListings}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              categoryFilter={categoryFilter}
              setCategoryFilter={setCategoryFilter}
              onSelectListing={setSelectedListing}
              selectedListing={selectedListing}
              onSendMessage={handleSendMessage}
            />
          )}
          {authToken && currentPage === 'post' && (
            <PostListingPage onPost={handlePostListing} />
          )}
          {authToken && currentPage === 'profile' && (
            <ProfilePage onUpgradePremium={handleUpgradePremium} />
          )}
        </main>
      </div>
    </AuthContext.Provider>
  );
}

function LoginPage({ onLogin, onSwitchSignup }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(email, password);
  };

  return (
    <div className="auth-page">
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Login</button>
      </form>
      <p>Don't have an account? <button onClick={onSwitchSignup}>Sign up</button></p>
    </div>
  );
}

function SignupPage({ onSignup, onSwitchLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSignup(email, password, name);
  };

  return (
    <div className="auth-page">
      <h2>Sign Up</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Sign Up</button>
      </form>
      <p>Already have an account? <button onClick={onSwitchLogin}>Login</button></p>
    </div>
  );
}

function PostListingPage({ onPost }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Jobs');
  const [price, setPrice] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onPost(title, description, category, price);
  };

  return (
    <div className="post-page">
      <h2>Post a Listing</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>Jobs</option>
          <option>Community Service</option>
          <option>Rentals</option>
          <option>Goods</option>
          <option>Other</option>
        </select>
        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        ></textarea>
        <input
          type="number"
          placeholder="Price (optional)"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
        <button type="submit">Post Listing</button>
      </form>
    </div>
  );
}

function BrowseListingsPage({
  listings,
  onBrowse,
  searchQuery,
  setSearchQuery,
  categoryFilter,
  setCategoryFilter,
  onSelectListing,
  selectedListing,
  onSendMessage
}) {
  React.useEffect(() => {
    onBrowse();
  }, [searchQuery, categoryFilter]);

  return (
    <div className="browse-page">
      <h2>Browse Listings</h2>
      <div className="filters">
        <input
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="all">All Categories</option>
          <option value="Jobs">Jobs</option>
          <option value="Community Service">Community Service</option>
          <option value="Rentals">Rentals</option>
          <option value="Goods">Goods</option>
          <option value="Other">Other</option>
        </select>
      </div>
      <div className="listings-grid">
        {listings.map((listing) => (
          <div key={listing.id} className="listing-card" onClick={() => onSelectListing(listing)}>
            <h3>{listing.title}</h3>
            <p>{listing.category}</p>
            <p className="price">{listing.price ? `$${listing.price}` : 'Contact for price'}</p>
          </div>
        ))}
      </div>
      {selectedListing && (
        <ListingDetailModal
          listing={selectedListing}
          onClose={() => onSelectListing(null)}
          onSendMessage={onSendMessage}
        />
      )}
    </div>
  );
}

function ListingDetailModal({ listing, onClose, onSendMessage }) {
  const [message, setMessage] = useState('');

  const handleSendMessage = () => {
    if (message.trim()) {
      onSendMessage(listing.userId, message);
      setMessage('');
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>×</button>
        <h2>{listing.title}</h2>
        <p><strong>Category:</strong> {listing.category}</p>
        <p><strong>Price:</strong> {listing.price ? `$${listing.price}` : 'Contact for price'}</p>
        <p><strong>Description:</strong> {listing.description}</p>
        <textarea
          placeholder="Message seller..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        ></textarea>
        <button onClick={handleSendMessage}>Send Message</button>
      </div>
    </div>
  );
}

function ProfilePage({ onUpgradePremium }) {
  return (
    <div className="profile-page">
      <h2>Profile</h2>
      <button onClick={onUpgradePremium}>Upgrade to Premium ($9.99/month)</button>
    </div>
  );
}

export default App;
