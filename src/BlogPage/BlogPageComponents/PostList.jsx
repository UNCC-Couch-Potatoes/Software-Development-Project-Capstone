import React, { useState } from 'react';
import BlogPost from './PostListComponents/BlogPost.jsx';
import './PostList.css';
import { useBlogs } from '../BlogsContext.js';
import BlogPostContextProvider from './PostListComponents/BlogPostContextProvider.jsx';
import loadingImg from './PostListComponents/PostListImages/loading.png'


function PostList({
    userFiltered = null,
    showCreatePost
  }) {

  const { userId: currentUserId, blogs: posts, following, loading, loadError, 
    filterId, feedType,
    tagsSearchList, blogSearchString, searchChange, acknowledgeSearchChange} = useBlogs();
  const postsData = userFiltered == null ? posts
    : posts.filter((post) => String(post.userId) === String(userFiltered));

  function compliesWithFilter(post){
    if (filterId != -1) { 
      return post.userId == filterId;
    }
    else return true;
  }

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
        let lowerCaseTagSearchList = tagsSearchList.map((tag) => tag.toLowerCase());
        //Run a filter on each tag on this post to see if the post has the tag in the tag search list.
        let matchingTags = post.tags.filter((tag) => lowerCaseTagSearchList.includes(tag.toLowerCase()));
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
      {searchChange? (<img onLoad={acknowledgeSearchChange}src = {loadingImg}/>) : !loading && postsData.filter((post) =>  compliesWithFilter(post) && compliesWithFeedType(post) && compliesWithSearch(post)).length !== 0? 
        postsData.map((post) => compliesWithFilter(post) && compliesWithFeedType(post) && compliesWithSearch(post)?(
            <div className='postListing' key={post.blogId}>
              <BlogPostContextProvider>
                <BlogPost 
                  post = {post}
                />
              </BlogPostContextProvider>
            </div>
          ):(<></>))
        :
        //If no posts found display a message, but check the feed type and follower count, if both are empty dispay a message on following people 
        feedType === 1 && following.length === 0? 
        (<p>Follow someone and their posts will end up here!</p>) 
        : 
        feedType === 2 && posts.filter((post) => post.userId === currentUserId).length === 0? 
        (<p>Make a post and you'll find it here!</p>)
        :
        posts.length === 0?
        (<p>There are no posts here! Likely an error on our part, check with us later</p>)
        :
        (<p>We looked far and wide but found no posts that match your search!</p>)
      } 
    </div>
  )
}

export default PostList