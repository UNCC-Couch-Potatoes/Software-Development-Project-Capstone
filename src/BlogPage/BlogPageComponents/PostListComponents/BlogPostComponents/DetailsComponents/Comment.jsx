import React, { useEffect, useState } from 'react'
import './Comment.css'
import CommentTop from './CommentComponents/CommentTop';

function Comment({comment}) {
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');

    const [name, setName] = useState(comment ? `User ${comment.userId}` : '');
    const [pfpSource, setPfpSource] = useState("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23ddd'/%3E%3Ccircle cx='32' cy='23' r='12' fill='%23888'/%3E%3Cpath d='M8 64a24 24 0 0148 0' fill='%23888'/%3E%3C/svg%3E");

    const content = comment?.commentContent || '';

    //Get User Data for this comment 
    useEffect(() => {
        const controller = new AbortController();
        async function loadUser() {
            try {
                    const res = await fetch(`/api/user-profiles/${comment.userId}`, {
                    credentials: 'include', signal: controller.signal
                });
                if (!res.ok) throw new Error(await responseError(res, 'Unable to load user for comment'));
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
            {!loading? (
                <div className='comment'>
                    <CommentTop
                        commentId = {comment.commentId}
                        userId = {comment.userId}
                        author = {name}
                        pfpSource = {pfpSource}
                    />
                    <p>{content}</p>
                </div>
            ):(<></>)}
        </div>
    )
}

export default Comment