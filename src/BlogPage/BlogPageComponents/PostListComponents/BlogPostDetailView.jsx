import React, { useContext, useEffect, useState } from 'react'
import './BlogPostDetailView.css'
import Top from './BlogPostComponents/Top.jsx';
import Content from './BlogPostComponents/Content.jsx';
import ActionBar from './BlogPostComponents/ActionBar.jsx';
import { BlogPostContext } from './BlogPostContextProvider.jsx';
import Comment from './BlogPostComponents/DetailsComponents/Comment.jsx';

function BlogPostDetailView({post}) {
    const [loadinguser, setLoadingUser] = useState(true);
    const [loadError, setLoadError] = useState('');

    const [name, setName] = useState(post ? `User ${post.userId}` : '');
    const [pfpSource, setPfpSource] = useState("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23ddd'/%3E%3Ccircle cx='32' cy='23' r='12' fill='%23888'/%3E%3Cpath d='M8 64a24 24 0 0148 0' fill='%23888'/%3E%3C/svg%3E");
    const date = post.datePosted;
    
    const header = post?.blogTitle || '';
    const tags = post?.tags || [];
    const content = post?.blogContent || '';

    const {comments, saveComment, saving, loading} = useContext(BlogPostContext);

    console.log(comments);

    //Comment Submission Handling
    const [formError, setFormError] = useState('');

    async function handleSubmit(e) {
        e.preventDefault();
        if (saving) return;
        const data = new FormData(e.currentTarget);
        const body = {
            commentContent: String(data.get('content') || '').trim()
        };
        
        if (!body.commentContent) {
            setFormError('Please fill out all fields.');
            return;
        }
        setFormError('');
        try {
            await saveComment(body);
        } catch (err) {
            setFormError(err.message === 'Failed to fetch'
                ? 'Unable to reach the server. Please try again.' : err.message);
        }
    }
    
    console.log("opening post with title " + header);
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
                console.log("ERROR LOADING" + loadError);
            } finally {
                if (!controller.signal.aborted) setLoadingUser(false);
            }
        }
        loadUser();
        return () => controller.abort();
    }, []);

    return (
        <div className='postDetailedView'>
            {!loadinguser? (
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
                    className ="Content"
                    header = {header}
                    tags = {tags}
                    content = {content}
                    />
                    <ActionBar 
                    className = "ActionBar" 
                    postData = {post}
                    />
                    {!saving && !loading? (
                        <div id="comment-section">
                            <form id="submit-comment" onSubmit={handleSubmit}>
                                {formError && <p role="alert">{formError}</p>}
                                <label>
                                    <input 
                                        id = 'comment-text'
                                        type="text" 
                                        name="content" 
                                        placeholder="Write a Comment" 
                                        required
                                        disabled={saving}
                                        minLength={1}
                                        maxLength={500}
                                    />
                                </label>
                            </form>
                            <div id="comment-list">
                                {comments.map((comment) => (
                                    <Comment comment = {comment}/>
                                ))}
                            </div>
                        </div>
                        ):
                        (<></>)
                    }
                </div>
                )
                :
                (<></>)
            }
        </div>
    )
}

export default BlogPostDetailView