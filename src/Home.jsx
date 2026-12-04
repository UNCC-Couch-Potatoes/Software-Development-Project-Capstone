import { useEffect, useState } from 'react';
import NotificationBell from './NotificationBell';
import { Link } from 'react-router-dom';
import './style.css';
import './home.css';

function useListings(path, label) {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState(`Loading ${label}…`);

  useEffect(() => {
    const controller = new AbortController();
    fetch(path, { credentials: 'include', signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Unable to load ${label}.`);
        return res.json();
      })
      .then((data) => { setItems(data); setStatus(''); })
      .catch((error) => {
        if (error.name !== 'AbortError') setStatus(`Unable to load ${label}.`);
      });
    return () => controller.abort();
  }, [path, label]);

  return { items, status };
}

const blogCard = (blog, authors) => ({
  id: blog.blogId,
  title: blog.blogTitle,
  route: '/blogs',
  creator: authors[blog.userId] || `User ${blog.userId}`,
  description: blog.blogContent.length > 180
    ? `${blog.blogContent.slice(0, 180).trimEnd()}…`
    : blog.blogContent,
  tags: blog.tags || [],
  stat: `${blog.views ?? 0} views`,
  date: blog.datePosted ? new Date(blog.datePosted).toLocaleDateString() : '',
});

const jamCard = (jam) => ({
  id: jam.jamId,
  title: jam.jamTitle,
  route: `/jams/${jam.jamId}`,
  description: jam.jamDescription,
  tags: jam.jamTags || [],
  stat: `${jam.entrantCount ?? 0} joined`,
  date: jam.startTime && jam.endTime
    ? `${new Date(jam.startTime).toLocaleDateString()}–${new Date(jam.endTime).toLocaleDateString()}`
    : 'Dates not set',
});

const jobCard = (job) => ({
  id: job.jobId,
  title: job.jobTitle,
  route: '/jobs',
  externalUrl: job.siteLink,
  description: job.jobDescription,
  tags: job.jobTags || [],
});

function ItemTitle({ item }) {
  if (item.externalUrl && /^https?:\/\//i.test(item.externalUrl)) {
    return <a href={item.externalUrl} target="_blank" rel="noopener noreferrer">{item.title}</a>;
  }
  return item.route ? <Link to={item.route}>{item.title}</Link> : item.title;
}

function ActivityGroup({ group, status }) {
  return (
    <section className="home-activity-group">
      <div className="home-activity-heading">
        <h3>{group.title}</h3>
        <Link to={group.route}>View all</Link>
      </div>
      {status && <p role="status">{status}</p>}
      <div className="home-activity-items">
        {group.items.map((item) => (
          <article className="home-activity-item" key={item.id ?? item.title}>
            <strong><ItemTitle item={item} /></strong>
            <span>{item.meta}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

function DiscoveryCard({ item}) {
  return (
    <article className="home-discovery-card">
      
      <div className="home-card-content">
        <div className="home-card-meta">
          <span>{item.creator}</span>
          <span>{item.stat}</span>
        </div>
        <h3><ItemTitle item={item} /></h3>
        {item.date && <p className="home-card-date">{item.date}</p>}
        <p>{item.description}</p>
        <div className="home-card-tags">
          {item.tags.map((tag) => <span key={tag}>{tag}</span>)}
        </div>
      </div>
    </article>
  );
}

function DiscoveryRow({ eyebrow, title, route, items, type, status }) {
  return (
    <section className="home-feed-section">
      <div className="home-section-heading">
        <div>
          <span>{eyebrow}</span>
          <h2>{title}</h2>
        </div>
        <Link to={route}>Explore all <span aria-hidden="true">→</span></Link>
      </div>
      {status && <p role="status">{status}</p>}
      <div className="home-card-row">
        {items.map((item) => <DiscoveryCard item={item} type={type} key={item.id ?? item.title} />)}
      </div>
    </section>
  );
}

function Home() {
  const { items: blogs, status: blogsStatus } = useListings('/api/blogs', 'blogs');
  const [authors, setAuthors] = useState({});

  useEffect(() => {
    const controller = new AbortController();
    const userIds = [...new Set(blogs.map((blog) => blog.userId))];
    Promise.all(userIds.map(async (userId) => {
      try {
        const res = await fetch(`/api/user-profiles/${userId}`, {
          credentials: 'include', signal: controller.signal,
        });
        if (!res.ok) return [userId, `User ${userId}`];
        const profile = await res.json();
        return [userId, [profile.firstName, profile.lastName].filter(Boolean).join(' ') || `User ${userId}`];
      } catch {
        return [userId, `User ${userId}`];
      }
    })).then((entries) => {
      if (!controller.signal.aborted) setAuthors(Object.fromEntries(entries));
    });
    return () => controller.abort();
  }, [blogs]);
  const { items: jobs, status: jobsStatus } = useListings('/api/jobs', 'jobs');
  const { items: jams, status: jamsStatus } = useListings('/api/jams', 'jams');
  const [resourceMenuOpen, setResourceMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [postsStatus, setPostsStatus] = useState('Loading resources…');
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/resources/mine', { credentials: 'include', signal: controller.signal })
      .then(res => { if (!res.ok) throw new Error('Unable to load your resources.'); return res.json(); })
      .then(data => { setPosts(data); setPostsStatus(data.length ? '' : 'You haven’t posted any resources yet.'); })
      .catch(e => { if (e.name !== 'AbortError') setPostsStatus(e.message); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setUser(data))
      .catch(() => setUser(null));
  }, []);

  const newestBlogs = [...blogs].sort((a, b) =>
    (Date.parse(b.datePosted) || 0) - (Date.parse(a.datePosted) || 0) || b.blogId - a.blogId);
  const trendingBlogs = [...newestBlogs].sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
  const postedBlogs = user ? newestBlogs.filter((blog) => blog.userId === user.userId) : [];
  const blogFeedStatus = blogsStatus || (!blogs.length ? 'No blogs posted yet.' : '');

  const newestJobs = [...jobs].sort((a, b) => b.jobId - a.jobId);
  const newestJams = [...jams].sort((a, b) => b.jamId - a.jamId);
  const popularJams = [...newestJams].sort((a, b) => (b.entrantCount ?? 0) - (a.entrantCount ?? 0));
  const hostedJams = user ? newestJams.filter((jam) => jam.ownerUserId === user.userId) : [];
  const postedJobs = user ? newestJobs.filter((job) => job.ownerUserId === user.userId) : [];

  const fullName = user ? `${user.firstName} ${user.lastName}`.trim() : '';
  const initials = user
    ? `${(user.firstName || '')[0] || ''}${(user.lastName || '')[0] || ''}`.toUpperCase()
    : '';

  return (
    <>
      <nav id="navbar" aria-label="Main navigation">
      <Link to="/">Home</Link>
      <Link to="/blogs">Blogs</Link>
      <Link to="/jams">Jams</Link>
      <Link to="/jobs">Jobs</Link>
      <Link to="/profile">Profile</Link>
      <NotificationBell />
      <div className="navbar-resources" onMouseEnter={() => setResourceMenuOpen(true)} onMouseLeave={() => setResourceMenuOpen(false)}
      onFocus={
        event => {
          if (event.target.tagName === 'A')
            setResourceMenuOpen(true);
          }
        }
      onBlur={
        event => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setResourceMenuOpen(false);
          }
        }
      onKeyDown={
        event => {
          if (event.key === 'Escape'){
              setResourceMenuOpen(false); event.stopPropagation();
            }
          }
        }>

      <div className="navbar-resources-heading">
        <Link to="/resources" onClick={() => setResourceMenuOpen(false)}>Resources</Link>
        <button type="button" className="navbar-dropdown-toggle" aria-label="Resource navigation" aria-expanded={resourceMenuOpen}
          aria-controls="navbar-resource-links" onClick={() => setResourceMenuOpen(value => !value)}>▾</button>
      </div>

      <div id="navbar-resource-links" className="navbar-dropdown" hidden={!resourceMenuOpen}>
        <Link to="/resources" onClick={() => setResourceMenuOpen(false)}>All resources</Link>
        <Link to="/resources/manage" onClick={() => setResourceMenuOpen(false)}>My resources</Link>
        <Link to="/resources/new" onClick={() => setResourceMenuOpen(false)}>Create a post</Link>
      </div>
    </div>
    </nav>

      <div className="home-shell">
        <aside className="home-sidebar" aria-label="Your activity">
          <div className="home-user-summary">
            <div className="home-avatar" aria-hidden="true">
              {user?.profilePicture ? <img src={user.profilePicture} alt="" /> : initials}
            </div>
            <div>
              <p>Welcome back</p>
              <h2>{fullName || 'Loading...'}</h2>
            </div>
          </div>
          <h2 className="home-sidebar-intro">Your Work</h2>
          <ActivityGroup status={blogsStatus || (!user ? 'Loading your activity…' : postedBlogs.length ? '' : 'You haven’t posted any blogs yet.')}
            group={{ title: 'Posted blogs', route: '/blogs', items: postedBlogs.map((blog) => ({
              id: blog.blogId, title: blog.blogTitle, route: '/blogs', meta: `${blog.views ?? 0} views`,
            })) }} />
          <ActivityGroup status={jamsStatus || (!user ? 'Loading your activity…' : hostedJams.length ? '' : 'You haven’t hosted any jams yet.')}
            group={{ title: 'Hosted jams', route: '/jams', items: hostedJams.map((jam) => ({
              id: jam.jamId, title: jam.jamTitle, route: `/jams/${jam.jamId}`, meta: `${jam.entrantCount ?? 0} joined`,
            })) }} />
          <ActivityGroup status={jobsStatus || (!user ? 'Loading your activity…' : postedJobs.length ? '' : 'You haven’t posted any jobs yet.')}
            group={{ title: 'Posted jobs', route: '/jobs', items: postedJobs.map((job) => ({
              id: job.jobId, title: job.jobTitle, route: '/jobs', externalUrl: job.siteLink, meta: (job.jobTags || []).join(' · '),
            })) }} />
          <ActivityGroup group={{ title: 'Posted resources', route: '/resources/manage', items: posts.map(post => ({ title: post.siteName, route: post.siteLink, meta: post.overview })) }} />
          {postsStatus && <p role="status">{postsStatus}</p>}
        </aside>

        <main className="home-main">

            <section className="home-hero">
            <div>
              <span className="home-kicker">Ctrl+F · Game dev community</span>
              <h1>Find, share, and build together.</h1>
              <p>
                Discover resources, join game jams, find jobs, and share what
                you're building with other game developers.
              </p>
            </div>
            <div className="home-hero-actions">
              <Link className="home-primary-action" to="/resources">Browse resources</Link>
              <Link className="home-secondary-action" to="/jams">Find a jam</Link>
            </div>
          </section>
          

          <DiscoveryRow eyebrow="Most viewed" title="Trending blogs" route="/blogs"
            items={trendingBlogs.slice(0, 4).map((blog) => blogCard(blog, authors))} type="blog" status={blogFeedStatus} />
          <DiscoveryRow eyebrow="New community posts" title="New blogs" route="/blogs"
            items={newestBlogs.slice(0, 4).map((blog) => blogCard(blog, authors))} type="blog" status={blogFeedStatus} />
          <DiscoveryRow eyebrow="Most participants" title="Popular jams" route="/jams"
            items={popularJams.slice(0, 4).map(jamCard)} type="jam" status={jamsStatus || (!jams.length ? 'No jams posted yet.' : '')} />
          <DiscoveryRow eyebrow="Recently posted" title="New jams" route="/jams"
            items={newestJams.slice(0, 4).map(jamCard)} type="jam" status={jamsStatus || (!jams.length ? 'No jams posted yet.' : '')} />
          <DiscoveryRow eyebrow="Recently posted" title="New jobs" route="/jobs"
            items={newestJobs.slice(0, 4).map(jobCard)} type="job" status={jobsStatus || (!jobs.length ? 'No jobs posted yet.' : '')} />
        </main>
      </div>
    </>
  );
}

export default Home;