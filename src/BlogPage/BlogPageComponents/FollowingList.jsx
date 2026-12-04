import React from 'react';
import './FollowingList.css';
import FollowingCard from './FollowListComponents/FollowingCard';
import { useBlogs } from '../BlogsContext';

function FollowingList({ onFilterChosen }) {
  const { following, loadingFollowing } = useBlogs();

  const handleFilterClick = (userID) => {
    if (onFilterChosen) onFilterChosen(userID);
  };

  return (
    <div>
      <div id="following">
        {loadingFollowing ? (
          <p className="following-empty">Loading following...</p>
        ) : following.length === 0 ? (
          <p className="following-empty">
            You're not following anyone yet. Follow people from their posts to see them here.
          </p>
        ) : (
          following.map((followedUserId) => (
            <div
              key={followedUserId}
              className="following-click"
              role="button"
              tabIndex={0}
              onClick={() => handleFilterClick(followedUserId)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleFilterClick(followedUserId);
              }}
            >
              <FollowingCard userId={followedUserId} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default FollowingList;