import React, { useContext } from 'react'
import { useState } from 'react';
import './CommentSettings.css';

import gearIcon from '../../BlogPostImages/gearIcon.png'
import { BlogPostContext } from '../../../BlogPostContextProvider';
import PopUpContainer from '../../../../../PopUpContainer';

function CommentSettings({ commentId }) {
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [editingPostOpen, setEditingPostOpen] = useState(false);
    const [deleteConfirmationOpen, setDeleteConfirmationOpen] = useState(false);
    const { comments, deleteComment, updateComment, saving} = useContext(BlogPostContext);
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
            commentContent: String(data.get('content') || '').trim()
        };

        if (!body.commentContent) {
            setFormError('Please fill out all fields.');
            return;
        }
        setFormError('');
        try {
            await updateComment(body);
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

    //Delete function for this comment
    function deleteThisComment() {
        console.log("Comment " + commentId + " is being deleted");
        deleteComment(commentId);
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
                                deleteThisComment();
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
                        <form className="comment-form" onSubmit={handleSubmit}>
                            <div className="HeaderBar">
                                <h1>Edit Comment Post</h1>
                                <input 
                                    type="submit" 
                                    defaultValue={saving ? 'Saving...' : 'Save'}
                                    disabled={saving}
                                    className='button'
                                    id="comment-submit"
                                />
                            </div>
                            {formError && <p role="alert">{formError}</p>}
                            <label>
                                <input 
                                    type="text" 
                                    name="content" 
                                    defaultValue={ comments.find((comment) => comment.commentId === commentId).commentContent}
                                    placeholder="Your Comment" 
                                    required
                                    disabled={saving}
                                    minLength={1}
                                    maxLength={50}
                                />
                            </label>
                        </form>
                    </div>
                </div>
            ) : (<></>)}
        </div>
    )
}

export default CommentSettings