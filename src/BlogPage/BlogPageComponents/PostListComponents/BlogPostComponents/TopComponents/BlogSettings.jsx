import React from 'react'
import { useState } from 'react';
import {useBlogs} from '../../../../BlogsContext';
import './BlogSettings.css';

import gearIcon from '../BlogPostImages/gearIcon.png';
import PopUpContainer from '../../../../PopUpContainer';

function BlogSettings({ blogId }) {
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [editingPostOpen, setEditingPostOpen] = useState(false);
    const [deleteConfirmationOpen, setDeleteConfirmationOpen] = useState(false);
    const { blogs, deleteBlog, updateBlog, saving} = useBlogs();
    const [formError, setFormError] = useState('');

    function toggleSettings() {
        console.log("Settings Button set to: " + !settingsOpen);
        setSettingsOpen(!settingsOpen);
    }

    //Open Close function for editing popup
    function openEditingPost() {
        setEditingPostOpen(true);
    }

    function closeEditingPost() { 
        setEditingPostOpen(false);
    }

    //Save function for editing post
    async function handleSubmit(e) {
        e.preventDefault();
        if (saving) return;
        const data = new FormData(e.currentTarget);
        const body = {
            blogId : blogId,
            blogTitle: String(data.get('title') || '').trim(),
            blogContent: String(data.get('content') || '').trim(),
            tags : data.get('tags')||''.split(',')
                        .map((tag) => tag.trim().toLowerCase())
                        .filter(Boolean)
        };
        if (!body.blogTitle || !body.blogContent) {
            setFormError('Please fill out all fields.');
            return;
        }
        setFormError('');
        try {
            await updateBlog(body);
            closeEditingPost();
            toggleSettings();
        } catch (err) {
            setFormError(err.message === 'Failed to fetch'
                ? 'Unable to reach the server. Please try again.' : err.message);
        }
    }

    
    //Open close functions for delete popup
    function openDeleteConfirmation() { 
        setDeleteConfirmationOpen(true);
    }

    function closeDeleteConfirmation(){
        setDeleteConfirmationOpen(false);
    }

    //Delete function for this blog
    function deleteThisBlog() {
        console.log("Blog " + blogId + " is being deleted");
        deleteBlog(blogId);
    }

    return (
        <div className="settingsContainer">
            <button
            className="settingsButton"
            type="button"
            src={gearIcon}
            onClick={toggleSettings}
            />
            {settingsOpen? (
                <div id="settingsMenu">
                    <p>Settings</p>
                    <input 
                    type="button"  
                    className='button'
                    id="editButton"
                    value="Edit"
                    onClick={openEditingPost}
                    />

                    <input
                    type="button"
                    className='button'
                    id="deleteButton"
                    value="Delete"
                    onClick={openDeleteConfirmation}
                    />
                </div>
            ) : (<></>)}
            {deleteConfirmationOpen? (
                <div>
                <PopUpContainer closeFunction={closeDeleteConfirmation}/>
                <div id='deleteConfirmation'>
                    <h1>Are you sure you want to delete this post?</h1>
                    <div id='deleteChoices'>
                        <input
                            type='button'
                            className='button'
                            id='YesButton'
                            value='Yes'
                            onClick={() => {
                                deleteThisBlog();
                                closeDeleteConfirmation();
                                toggleSettings();
                            }}
                        />
                        <input
                            type='button'
                            className='button'
                            id='NoButton'
                            value='No'
                            onClick={() => {
                                closeDeleteConfirmation();
                            }}
                        />
                    </div>
                </div>
                </div>
            ) 
            : (<></>)}
            {editingPostOpen? (
                <div>
                    <PopUpContainer closeFunction={closeEditingPost}/>
                    <div id="editPost">
                        <form className="blog-form" onSubmit={handleSubmit}>
                            <div className="HeaderBar">
                                <h1>Edit Blog Post</h1>
                                <input 
                                    type="submit" 
                                    defaultValue={saving ? 'Saving...' : 'Save'}
                                    disabled={saving}
                                    className='button'
                                    id="blog-submit"
                                />
                            </div>
                            {formError && <p role="alert">{formError}</p>}
                            <label>
                                <input 
                                    type="text" 
                                    name="title" 
                                    defaultValue={ blogs.find((blog) => blog.blogId === blogId).blogTitle }
                                    placeholder="Title" 
                                    required
                                    disabled={saving}
                                    minLength={1}
                                    maxLength={50}
                                />
                            </label>
                            <label>
                                <input
                                    type="text"
                                    name="tags"
                                    placeholder="Tags, Seperate with commas"
                                    disabled={saving}
                                />
                            </label>
                            <label>
                                <textarea
                                    name="content" 
                                    defaultValue={ blogs.find((blog) => blog.blogId === blogId).blogContent }
                                    placeholder="Content"
                                    required
                                    disabled={saving}
                                    minLength={1}
                                    maxLength={2000}
                                />
                            </label>
                        </form>
                    </div>
                </div>
            ) : (<></>)}
        </div>
    )
}

export default BlogSettings