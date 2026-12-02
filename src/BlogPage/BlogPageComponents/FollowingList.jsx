import React from 'react'
import './FollowingList.css'
import FollowingCard from './FollowListComponents/FollowingCard'
import { BlogsContext } from '../BlogsContext';
import { useBlogs } from '../BlogsContext';

function FollowingList(onFilterChosen) {
  const {following, loadingFollowing, setLoadingFollowing} = useBlogs(); 

  //Filter feature for when one of these cards is clicked
  const handleFilterClick = (userID) => {
    onFilterChosen(userID);
  };

  return (
      <div id="following">
          <h1 id="followingTitle">FollowingList</h1>
          {/* Populate following list with following cards */}
          {loadingFollowing ? (
            <p>Loading following...</p>
          ) : (
            following.map((followedUserId) => (
              <FollowingCard
                userId = {followedUserId}
              />
            ))
          )}
          
      </div>
  )
}

export default FollowingList