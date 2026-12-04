import { useState } from 'react';
import NotificationBell from '../NotificationBell';
import { Link } from 'react-router-dom';
import PostList from './BlogPageComponents/PostList.jsx';
import FollowingList from './BlogPageComponents/FollowingList.jsx';
import './Blogs.css';
import CreateBlog from './CreateBlog.jsx';
import BlogsContextProvider from './BlogsContextProvider.jsx';

function Blogs() {
    const [createPostVisible, setCreatePostVisible] = useState(false);

    const showCreatePost = () => setCreatePostVisible(true);
    const hideCreatePost = () => setCreatePostVisible(false);

    return (
        <BlogsContextProvider>
            <div id="navbar">
                <Link to="/">Home</Link>
                <Link to="/Blogs">Blogs</Link>
                <Link to="/Jams">Jams</Link>
                <Link to="/Jobs">Jobs</Link>
                <Link to="/Profile">Profile</Link>
                <NotificationBell />
                <Link to="/Resources">Resources</Link>
            </div>

            {createPostVisible && (
                <CreateBlog id="blog-creation" closeCreateBlog={hideCreatePost} />
            )}

            <div className="blog-shell">
                <header className="blog-hero">
                    <div className="blog-hero-text">
                        <span className="blog-eyebrow">CtrlF · Game Dev Community</span>
                        <h1>Blogs</h1>
                        <p>Devlogs, tips and project updates from developers you follow.</p>
                    </div>
                    <button type="button" className="blog-hero-btn" onClick={showCreatePost}>
                        + Write a post
                    </button>
                </header>

                <div id="blog-page">
                    <aside className="blog-sidebar">
                        <h2>Following</h2>
                        <p>Click someone to see only their posts. Click again to show everyone.</p>
                        <FollowingList />
                    </aside>

                    <main className="blog-feed">
                        <PostList showCreatePost={showCreatePost} />
                    </main>
                </div>
            </div>
        </BlogsContextProvider>
    );
}

export default Blogs;