import React, { useContext } from 'react';
import Top from './BlogPostComponents/Top.jsx';
import Content from './BlogPostComponents/Content.jsx';
import ActionBar from './BlogPostComponents/ActionBar.jsx';
import './BlogPost.css';
import { useEffect, useState } from 'react';
import BlogPostDetailView from './BlogPostDetailView.jsx';
import PopUpContainer from '../../PopUpContainer.jsx';
import { useBlogs } from '../../BlogsContext.js';
import { BlogPostContext } from './BlogPostContextProvider.jsx';


function BlogPost({post}) {  
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const {addView} = useBlogs();
  const {setBlogIdAndGetInfo} = useContext(BlogPostContext);
  setBlogIdAndGetInfo(post.blogId);

  const [name, setName] = useState(post ? `User ${post.userId}` : '');
  const [pfpSource, setPfpSource] = useState("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23ddd'/%3E%3Ccircle cx='32' cy='23' r='12' fill='%23888'/%3E%3Cpath d='M8 64a24 24 0 0148 0' fill='%23888'/%3E%3C/svg%3E");
  const date = post.datePosted;
  
  const header = post?.blogTitle || '';
  const tags = post?.tags || [];
  const content = post?.blogContent || '';

  //Used for detailed view 
  const [detailedViewOpen, setDetailedViewOpen] = useState(false);

  function openDetailedView() {
    setDetailedViewOpen(true);
    //Add a view to the post
    //API Call time!
    addView(post.blogId);
  }

  function closeDetailedView() {
    setDetailedViewOpen(false);
  }
  //console.log(post.userId)
  //console.log(date);

  //Get User Data for this post 
  useEffect(() => {
    const controller = new AbortController();
    async function loadUser() {
        try {
             const res = await fetch(`/api/user-profiles/${post.userId}`, {
                credentials: 'include', signal: controller.signal
            });
            if (!res.ok) throw new Error(await responseError(res, 'Unable to load user for blog post'));
            const data = await res.json();
            if (!controller.signal.aborted) {
                //Set the user data using states
                setName(`${data.firstName} ${data.lastName}`);

                //check the pfp soruce first before setting it, ensure it is valid
                //console.log(data.profilePicture);
                if (data.profilePicture != null) setPfpSource(data.profilePicture);
            }
        } catch (err) {
            if (!controller.signal.aborted) setLoadError(err.message);
        } finally {
            if (!controller.signal.aborted) setLoading(false);
        }
    }
    loadUser();
    return () => controller.abort();
  }, []);

  return (
    <div>
      <div className='Post'>
          {post != null && !loading ? (
            <div>
              <Top
                className="Top"
                blogId = {post.blogId}
                userId = {post.userId}
                author = {name}
                date = {date}
                pfpSource = {pfpSource}
              />
              <Content 
                clickFunction = {openDetailedView}
                className ="Content"
                header = {header}
                tags = {tags}
                content = {content}
              />
              <ActionBar 
                className = "ActionBar" 
                postData = {post}
              />
            </div>
          ) :
          ( 
            <>
              <p>NO CONTENT!</p>
            </>
          )
        }
      </div>

      {detailedViewOpen? (
        <div>
          <PopUpContainer closeFunction={closeDetailedView}/>
          <BlogPostDetailView post={post}/>
        </div>):(<></>)}
    </div>
  )
}

export default BlogPost