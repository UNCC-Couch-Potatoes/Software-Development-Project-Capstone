import React, { createContext, useEffect, useRef, useState } from 'react'

export const BlogPostContext = createContext(null);

function BlogPostContextProvider(props) {
    const [blogId, setBlogId] = useState(-1);
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [saving, setSaving] = useState(false);
    const savingRef = useRef(false);
    const createdComments = useRef(new Map());

    function setBlogIdAndGetInfo(blogIdToSet) {
        setBlogId(blogIdToSet);
        //Load blogs using an async function
        useEffect(() => {
            const controller = new AbortController();
            async function loadComments() {
                try {
                    const res = await fetch(`/api/comments`, {
                        credentials: 'include', signal: controller.signal
                    });
                    if (!res.ok) throw new Error(await responseError(res, 'Unable to load comments for blogId' + blogIdToSet));
                    const data = await res.json();
                    if (!controller.signal.aborted) {
                        //console.log(data);
                        const merged = new Map(data.map((comment) => [comment.commentId, comment]))
                        console.log(merged);
                        createdComments.current.forEach((comment, id) => merged.set(id, comment));
                        setComments([...merged.values()].sort((a, b) => b.commentId - a.commentId).filter((comment) => comment.blogId === blogIdToSet));
                    }
                } catch (err) {
                    if (!controller.signal.aborted) setLoadError(err.message);
                } finally {
                    if (!controller.signal.aborted) setLoading(false);
                }
            }

            loadComments();
            return () => controller.abort();
        }, []);
    }

    async function saveComment({commentContent}) {
        if (savingRef.current) throw new Error('A comment is already being saved.');
        const body = {
            commentContent: String(commentContent || '').trim(),
            blogId: blogId
        };

        //console.log(body.datePosted);
        
        if (!blogId) throw new Error('Blog must have an id set');
        if (!body.commentContent) throw new Error('Please fill out all fields.');
        savingRef.current = true;
        setSaving(true);
        try {
            const res = await fetch('/api/comments', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            if (!res.ok) throw new Error(await responseError(res, 'Unable to create post'));
            const newComment = await res.json();
            createdComments.current.set(newComment.commentId, newComment);
            setComments((current) => [newComment, ...current.filter((comment) => comment.commentId !== newComment.commentId)]);
            
            return newComment;
        } catch (err) {
            if (err.message === 'Failed to fetch') {
                throw new Error('Unable to reach the server. Please try again.');
            }
            throw err;
        } finally {
            savingRef.current = false;
            setSaving(false);
        }
    }

    async function updateComment({ commentId, commentContent}) {
        if (savingRef.current) throw new Error('A post is already being saved.');
        const body = {
            commentContent: String(commentContent || '').trim()
        };

        //console.log(body.datePosted);
        
        if (!body.commentContent) throw new Error('Please fill out all fields.');
        savingRef.current = true;
        setSaving(true);
        try {
            const res = await fetch(`/api/comments/${commentId}`, {
                method: 'PUT',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            if (!res.ok) throw new Error(await responseError(res, 'Unable to create post'));
            const newComment = await res.json();
            createdComments.current.set(newComment.commentId, newComment);
            setComments((current) => [newComment, ...current.filter((comment) => comment.commentId !== newComment.commentId)]);
            
            return newComment;
        } catch (err) {
            if (err.message === 'Failed to fetch') {
                throw new Error('Unable to reach the server. Please try again.');
            }
            throw err;
        } finally {
            savingRef.current = false;
            setSaving(false);
        }
    }

    async function deleteComment(commentId) {
        try {
            const res = await fetch(`/api/comments/${commentId}`, {
                method: 'DELETE',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' }
            });
            if (!res.ok) throw new Error(await responseError(res, 'Unable to delete post'));
            createdComments.current.delete(commentId);
            setComments((current) => current.filter((comment) => comment.commentId !== commentId));

        }
        catch (err) {
            if (err.message === 'Failed to fetch') {
                throw new Error('Unable to reach the server. Please try again.');
            }
            throw err;
        }
    }

    const contextValue = {blogId, setBlogIdAndGetInfo, comments, saveComment, updateComment, deleteComment, saving, loading}

    return <BlogPostContext.Provider value={contextValue}>
        {props.children}    
    </BlogPostContext.Provider>
}

export default BlogPostContextProvider