import React from 'react';
import './style.css';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import Login from './Login';
import Home from './Home';
import Blogs from './BlogPage/Blogs';
import Jams from './Jams';
import JamPage from './JamPage';
import CollabPage from './CollabPage';
import Jobs from './Jobs';
import Profile from './Profile';
import Resources from './Resources';
import Register from './Register';
import BlogsContextProvider from './BlogPage/BlogsContextProvider.jsx';
import { ResourceManager, ResourceEditor, ResourcePage } from './ResourcePosts';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected pages: require login */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />
          <Route path="/blogs" element={<BlogsContextProvider><Blogs /></BlogsContextProvider>} />
          <Route path="/jams" element={<Jams />} />
          <Route path="/jams/:id" element={<JamPage />} />
          <Route path="/collabs/:id" element={<CollabPage />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/resources/manage" element={<ResourceManager />} />
          <Route path="/resources/new" element={<ResourceEditor />} />
          <Route path="/resources/:id" element={<ResourcePage />} />
          <Route path="/resources/:id/edit" element={<ResourceEditor />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;