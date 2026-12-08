import React, { useEffect, useRef, useState } from 'react';
import { BlogsContext } from './BlogsContext.js';

async function responseError(res, fallback) {
    if (res.status === 401) return 'Please log in again before creating a post.';
    const error = await res.json().catch(() => null);
    return error?.detail || error?.message || `${fallback} (${res.status}). Please try again.`;
}

function BlogsContextProvider({ children }) {
    const [blogs, setBlogs] = useState([]);
    const [tags, setTags] = useState([]);
    const [following, setFollowing] = useState([]);
    const [loadingFollowing, setLoadingFollowing] = useState(true);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [saving, setSaving] = useState(false);
    const [userId, setUserId] = useState(null);
    const [filterId, setFilterId] = useState(-1);
    const [feedType, setFeedType] = useState(0);
    const [blogSearchString, setBlogSearchString] = useState("");
    const [tagsSearchList, setTagsSearchList] = useState([]);
    const savingRef = useRef(false);
    const createdBlogs = useRef(new Map());

    
    function addTagToList(tag) {
        if (!tags.includes(tag)){
            console.log(tag + " is added to tag list");
            setTags((current) => current.concat(tag));
            console.log(tags);
        }
        else {
            //console.log(tag + " is already in list.")
        }
    }

    //Make a call to set the current user id, no user id it is set to null
    useEffect(() => {
     let cancelled = false;
     fetch('/api/auth/me', { credentials: 'include' })
         .then((res) => (res.ok ? res.json() : null))
         .then((user) => { if (!cancelled && user) setUserId(user.userId); })
         .catch(() => {});
     return () => { cancelled = true; };
    }, []);

    //Load blogs using an async function
    useEffect(() => {
        const controller = new AbortController();
        async function loadBlogs() {
            try {
                const res = await fetch('/api/blogs', {
                    credentials: 'include', signal: controller.signal
                });
                if (!res.ok) throw new Error(await responseError(res, 'Unable to load blog posts'));
                const data = await res.json();
                if (!controller.signal.aborted) {
                    const merged = new Map(data.map((blog) => [blog.blogId, blog]));
                    createdBlogs.current.forEach((blog, id) => merged.set(id, blog));
                    setBlogs([...merged.values()].sort((a, b) => b.blogId - a.blogId));
                    //Set tags
                    const tagsAdding = [];
                    merged.forEach((blog) => blog.tags.forEach((tag) => { 
                        if (!tagsAdding.includes(tag)){
                            console.log(tag + " is added to tag list");
                            tagsAdding.push(tag);
                            console.log(tagsAdding);
                        }
                        else { 
                            console.log(tag + " is already in list.")
                        }
                    }));

                    setTags(tagsAdding);
                }
            } catch (err) {
                if (!controller.signal.aborted) setLoadError(err.message);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }
        loadBlogs();
        return () => controller.abort();
    }, []);
    
    function updateFollowingList(newFollowingList) {
        setFollowing(newFollowingList);
        //setFollowing(following.sort((a, b) => a - b));
        console.log("Updated Following List: " +  following);
        //setLoadingFollowing(false);
    }

    //Load in Following List
    useEffect(() => {
        setLoadingFollowing(true);

        const controller = new AbortController();
        async function loadFollowing() {
            try {
                const res = await fetch('/api/followers/following', {
                    credentials: 'include', signal: controller.signal
                });

                if (!res.ok) throw new Error(await responseError(res, 'Unable to load following'));
                const data = await res.json();
                if (!controller.signal.aborted) {
                    //const merged = new Map(data.map((followed) => [followed]));
                    //createdBlogs.current.forEach((blog, id) => merged.set(id, blog));
                    updateFollowingList(data);
                }
            } catch (err) {
                if (!controller.signal.aborted) setLoadError(err.message);
            } finally {
                if (!controller.signal.aborted) setLoadingFollowing(false);
            }
        }
        loadFollowing();
        return () => controller.abort();
    }, []);
    
    async function followUser(userFollowing){
        setLoadingFollowing(true);
        try {
            console.log("User: " + userId + " making follow to User: " + userFollowing);
            const res = await fetch(`/api/followers/follow/${userFollowing}`, {
                method: 'POST',
                credentials: 'include', 
                headers: { 'Content-Type': 'application/json' }
            });
            if (!res.ok) throw new Error(await responseError(res, 'Failed to follow user'));
            updateFollowingList((current) => current.concat(userFollowing));
        }
        catch (err) {
            if (err.message === 'Failed to fetch') {
                throw new Error('Unable to reach the server. Please try again.');
            }
            throw err;
        }
        finally{
            setLoadingFollowing(false);
        }
    }

    async function unfollowUser(userUnfollowing){
        setLoadingFollowing(true);
        try {
            console.log("User: " + userId + " making unfollow to User: " + userUnfollowing);
            const res = await fetch(`/api/followers/follow/${userUnfollowing}`, {
                method: 'DELETE',
                credentials: 'include', 
                headers: { 'Content-Type': 'application/json' }
            });
            if (!res.ok) throw new Error(await responseError(res, 'Failed to unfollow user'));
            updateFollowingList((current) => current.filter((followingList) => followingList !== userUnfollowing));
        }
        catch (err) {
            if (err.message === 'Failed to fetch') {
                throw new Error('Unable to reach the server. Please try again.');
            }
            throw err;
        }
        finally{
            setLoadingFollowing(false);
        }
    }

    async function saveBlog({ blogTitle, blogContent, tags }) {
        if (savingRef.current) throw new Error('A post is already being saved.');
        const body = {
            blogTitle: String(blogTitle || '').trim(),
            blogContent: String(blogContent || '').trim(),
            datePosted: new Date().toISOString(),
            tags: tags,
            userId: userId
        };

        //console.log(body.datePosted);
        
        if (!body.blogTitle || !body.blogContent) throw new Error('Please fill out all fields.');
        if (body.blogTitle.length > 50) throw new Error('Title must be 1 to 50 characters.');
        savingRef.current = true;
        setSaving(true);
        try {
            const res = await fetch('/api/blogs', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            if (!res.ok) throw new Error(await responseError(res, 'Unable to create post'));
            const newBlog = await res.json();
            createdBlogs.current.set(newBlog.blogId, newBlog);
            setBlogs((current) => [newBlog, ...current.filter((blog) => blog.blogId !== newBlog.blogId)]);

            //Set tags
            blogs.forEach((blog) => blog.tags.forEach((tag) => addTagToList(tag)));
            
            return newBlog;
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

    async function updateBlog({ blogId, blogTitle, blogContent, tags }) {
        if (savingRef.current) throw new Error('A post is already being saved.');
        const body = {
            blogTitle: String(blogTitle || '').trim(),
            blogContent: String(blogContent || '').trim(),
            tags: tags,
            userId: userId
        };

        //console.log(body.datePosted);
        
        if (!body.blogTitle || !body.blogContent) throw new Error('Please fill out all fields.');
        if (body.blogTitle.length > 50) throw new Error('Title must be 1 to 50 characters.');
        savingRef.current = true;
        setSaving(true);
        try {
            const res = await fetch(`/api/blogs/${blogId}`, {
                method: 'PUT',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            if (!res.ok) throw new Error(await responseError(res, 'Unable to create post'));
            const newBlog = await res.json();
            createdBlogs.current.set(newBlog.blogId, newBlog);
            setBlogs((current) => [newBlog, ...current.filter((blog) => blog.blogId !== newBlog.blogId)]);

            //Set tags
            newBlog.tags.forEach((tag) => addTagToList(tag));
            
            return newBlog;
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

    async function deleteBlog(blogId) {
        try {
            const res = await fetch(`/api/blogs/${blogId}`, {
                method: 'DELETE',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' }
            });
            if (!res.ok) throw new Error(await responseError(res, 'Unable to delete post'));
            createdBlogs.current.delete(blogId);
            setBlogs((current) => current.filter((blog) => blog.blogId !== blogId));

        }
        catch (err) {
            if (err.message === 'Failed to fetch') {
                throw new Error('Unable to reach the server. Please try again.');
            }
            throw err;
        }
    }

    
    async function addView(blogId){
        try {
            const res = await fetch(`/api/blogs/${blogId}/view`, {
                method: 'POST',
                credentials: 'include'
            });
            if (!res.ok) throw new Error(await responseError(res, 'Unable to give post view'));
            
            //Update blog to have a view.
            let updatedBlog = blogs.find((blog) => blog.blogId === blogId);
            updatedBlog.views += 1;

            let changedBlogs = blogs;
            changedBlogs.splice(blogId, 1, updatedBlog)
            setBlogs(changedBlogs);
        }
        catch (err) {
            if (err.message === 'Failed to fetch') {
                throw new Error('Unable to reach the server. Please try again.');
            }
            throw err;
        }
    }

    function setFeedToAll() { 
        console.log("Setting feed to all");
        if (feedType != 0) {
            //All is 0
            setFeedType(0);
            setFilterId(-1);
        }
    }

    function setFeedToFollowing(){
        console.log("Setting feed to following");
        if (feedType != 1) {
            //Following is 1
            setFeedType(1);
            setFilterId(-1);
        }
    }

    function setFeedToMyPosts(){
        console.log("Setting feed to my Posts");
        if (feedType != 2) {
            //My Posts is 2
            setFeedType(2);
            setFilterId(-1);
        }
    }

    return (
        <BlogsContext.Provider value={{ blogs, following,
            saveBlog, updateBlog, deleteBlog, addView, tags, followUser, unfollowUser, 
            filterId, setFilterId, tagsSearchList, setTagsSearchList, blogSearchString, setBlogSearchString,
            feedType, setFeedToAll, setFeedToFollowing, setFeedToMyPosts,
            loadingFollowing, setLoadingFollowing, loading, loadError, saving, userId}}>
            {children}
        </BlogsContext.Provider>
    );
}

export default BlogsContextProvider;
