import React, { useContext } from 'react'
import LikeButton from './ActionBarComponents/LikeButton.jsx'
import './ActionBar.css'
import { BlogPostContext } from '../BlogPostContextProvider.jsx';

function ActionBar({postData}) {
  const {comments} = useContext(BlogPostContext);
  
  return (
    <div className='ActionBar'> 
      {/*<LikeButton
            className='LikeButton'
            postData = {postData}
        />*/}
      <p>Views: {postData.views}</p>
      <p>Comments: {comments.length}</p>
    </div>
  )
}

export default ActionBar