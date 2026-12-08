import React from 'react';
import BlogPost from './PostListComponents/BlogPost.jsx';
import './PostList.css';
import { useBlogs } from '../BlogsContext.js';
import BlogPostContextProvider from './PostListComponents/BlogPostContextProvider.jsx';


function PostList({
    userFiltered = null,
    showCreatePost
  }) {

  const { userId: currentUserId, blogs: posts, following, loading, loadError, 
    filterId, feedType,
    tagsSearchList, blogSearchString } = useBlogs();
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

  function compliesWithSearch(post) { 
    //First see if the post matches the search field, if the there is a search field
    //Return false if post doesnt match search field
    if (blogSearchString.length !== 0) { 
      let isValid = false;
      //Check header first, if it exists, if not valid continue to body
      if (post.blogTitle) { 
        isValid = post.blogTitle.toLowerCase().includes(blogSearchString.toLowerCase());
      }

      //Check body second, if not valid return false here
      if (!isValid) { 
        //Check existence
        if(post.blogContent) {
          //If the string is not included in the body then return false
          if(!post.blogContent.toLowerCase().includes(blogSearchString.toLowerCase())){
            return false;
          }
        }
        else return false;
      }
    }

    //Second see if the post includes at least one of the tags in the tagSearchList, if there is tags in the list
    //Return false if post doesnt match tag field
    if (tagsSearchList.length !== 0) { 
      if(post.tags) {
        //Run a filter on each tag on this post to see if the post has the tag in the tag search list.
        let matchingTags = post.tags.filter((tag) => tagsSearchList.includes(tag.toLowerCase()));
        if (matchingTags.length === 0) return false;
      }
    }

    //return true if no false cases hit
    return true;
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
      {filterId === -1? postsData.map((post) => compliesWithFeedType(post) && compliesWithSearch(post)?(
          <div className='postListing' key={post.blogId}>
            <BlogPostContextProvider>
              <BlogPost 
                post = {post}
              />
            </BlogPostContextProvider>
          </div>
        ):(<></>))
        :
        //If filter is active run the posts through the filter key instead instead
        postsData.map((post) => post.userId === filterId && compliesWithFeedType(post) && compliesWithSearch(post)? (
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