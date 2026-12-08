import React, { Component } from 'react'
import './Top.css'
import { BlogsContext } from '../../../BlogsContext';
import { useState } from 'react';
import { useBlogs } from '../../../BlogsContext';
import BlogSettings from './TopComponents/BlogSettings';

export default function Top({blogId, userId, author, date, pfpSource}) {
  //console.log(userId);
  const {userId: currentUserId, followUser, unfollowUser, following, filterId, setFilterId} = useBlogs();

  const [followButtonValue, setFollowButtonValue] = useState("Following");
  function followButtonValueToFollowing() { setFollowButtonValue("Following"); }
  function followButtonValueToUnfollow() { setFollowButtonValue("Unfollow"); }
  //const [isFollowing, setIsFollowing] = useState((following.indexOf(userId) > -1));
  //console.log("Following for User "  + userId + ": " + isFollowing);
  

  function performFollow() { 
    console.log("performing follow for User: " + userId + ", AKA: " + author);
    //Use the Blogs Context Providers Follow user function.
    followUser(userId);

    //Set the following variable to true. 
    //setIsFollowing(true);
  };

  function performUnfollow() { 
    console.log("performing unfollow for User: " + userId + ", AKA: " + author);
    if (filterId === userId) {
      setFilterId(-1); // Reset the filter if the user being unfollowed is currently filtered 
    }

    //Use the Blogs Context Providers Unfollow user function.
    unfollowUser(userId);

    //Set the following variable to false. 
    //setIsFollowing(false);
  };


  //This function just simplifies the date to something legible 
  const simplyfyDate = ((date) => {
    if (date == null || !date) return '';

    //console.log("Simplifying Date:" + date);

    let newDate = new Date(date);

    return `Posted: ${newDate.getMonth()}/${newDate.getDate()}/${newDate.getFullYear()}`;
  });

  return (
    <div className="topContainer">
      <div className = "leftItem">
        <img className ="profilePicture" 
          src = {pfpSource}
          alt = "Profile Picture"
        /> 
        <div className="postInfo">
          <p className='authorName'>{author}</p>
          <p className='datePosted'>{simplyfyDate(date)}</p>
        </div>
      </div>
      {/*Here we check if the userId matches with the session id,
       if not then we check if following is true or not, this effect the button that will be displayed*/}
      <div className="rightItem">
        {(userId === currentUserId)? (
            <BlogSettings blogId={blogId}/>
          ) : !(following.indexOf(userId) > -1)? (
            <input 
            type="button" 
            className='button'
            id="followButton" 
            value="Follow"
            onClick={performFollow}
            />
          ) : (
            <input 
            type="button" 
            className='button'
            id="followingButton" 
            value={followButtonValue}
            onMouseOver={followButtonValueToUnfollow}
            onMouseOut={followButtonValueToFollowing}
            onClick={performUnfollow}
            />
          )
        }
      </div>
    </div>
  )
}
