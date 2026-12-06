import React from 'react';
import BlogPost from './PostListComponents/BlogPost.jsx';
import './PostList.css';
import { useBlogs } from '../BlogsContext.js';


function PostList({
    userFiltered = null,
    showCreatePost
  }) {

  const { userId: currentUserId, blogs: posts, following, loading, loadError, filterId, feedType } = useBlogs();
  const postsData = userFiltered == null ? posts
    : posts.filter((post) => String(post.userId) === String(userFiltered));


  function compliesWithFeedType(post) { 
    switch(feedType) { 
      //ALL, do nothing its all
      case 0: 
        return true;
        break;

      //Following, check if it complies with any of the people in the following list
      case 1: 
        let found = following.find((userId) => userId === post.userId);
        return (found !== undefined)
        break;

      //Ensure all posts have the userId = to this userId
      case 2: 
        return post.userId === currentUserId;
        break;
    }
  }

  return (
    <div id="posts">
      <div id="postsTitle">
        <h1>Posts</h1>
        {/*TODO: Make a component for post creation */}
        <input 
          type="button"
          value="Create Post"
          className='button'
          id ="CreatePostButton"
          onClick={() => {showCreatePost()}}
        />
      </div>
      {loading && <p role="status">Loading posts...</p>}
      {loadError && <p role="alert">{loadError}</p>}
      {!loading && !loadError && postsData.length === 0 && <p>No posts yet.</p>}
      {/* Populate with posts and ID */}
      {filterId === -1? postsData.map((post) => compliesWithFeedType(post)?(
          <div className='postListing' key={post.blogId}>
            <BlogPost 
              post = {post}
            />
          </div>
        ):(<></>))
        :
        //If filter is active run the posts through the filter key instead instead
        postsData.map((post) => post.userId === filterId && compliesWithFeedType(post)? (
          <div className='postListing' key={post.blogId}>
            <BlogPost 
              post = {post}
            />
          </div>
        ): (<></>))}
    </div>
  )
}

export default PostList