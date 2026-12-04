import React from 'react';
import './FollowingList.css';
import FollowingCard from './FollowListComponents/FollowingCard';
import { useBlogs } from '../BlogsContext';

function FollowingList() {
  const { following, loadingFollowing } = useBlogs();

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
            <FollowingCard key={followedUserId} userId={followedUserId} />
          ))
        )}
      </div>
    </div>
  );
}

export default FollowingList;