import React from 'react'
import { useState } from 'react';
import {useBlogs} from '../../../../BlogsContext';
import './BlogSettings.css';

import gearIcon from '../BlogPostImages/gearIcon.png';
import PopUpContainer from '../../../../PopUpContainer';
import useResourceTags from '../../../../../useResourceTags';

function BlogSettings({ blogId }) {
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [editingPostOpen, setEditingPostOpen] = useState(false);
    const [deleteConfirmationOpen, setDeleteConfirmationOpen] = useState(false);
    const { blogs, deleteBlog, updateBlog, saving} = useBlogs();
    const [formError, setFormError] = useState('');

    const [tagsSearchChipsList, setTagsSearchChipsList] = useState([]);
    const [tagSearchString, setTagSearchString] = useState("");

    const [tagsAddedList, setTagsAddedList] = useState([]);

    //Tag Group resource
    const { groups: tagGroups, status: tagsStatus, error: tagsError } = useResourceTags();
    const availableTags = tagGroups
    .filter(group => group.title !== 'User Made')
    .flatMap(group => group.tags);

    //console.log(availableTags);
    
    function updateTagsSearchChipList(search) { 
        //loop through each blog post and collect each tag, eliminate duplicates
        //console.log(availableTags);
        if (!search) setTagsSearchChipsList([]);
        else {
            let searchArr = [];
            searchArr = availableTags.filter((tag) => !tagsAddedList.includes(tag) && tag.toLowerCase().includes(search.toLowerCase()));
            //console.log(search);
            //console.log(searchArr);
            setTagsSearchChipsList(searchArr);
        }
    }

    function addChipToList(tagAdding){ 
        //This will take the tag string, add it to the "tagSearch" list, and also add a chip to an array of chips
        //Chips will have a function when clicked to remove themselves and run the "removeChipFromList" to remove themselves from the list
        console.log("attemptiong to add " + tagAdding + " to list.");
        if (!tagsAddedList.includes(tagAdding)){
            console.log("Success!");
            console.log(tagsAddedList.concat([tagAdding]));
            setTagsAddedList(tagsAddedList.concat([tagAdding]));
        }

        //Reset Tag Search after adding a chip
        setTagSearchString("");
        setTagsSearchChipsList("");
    }
    
    function removeChipFromList(tagRemoving){
        //This will remove the tag string from the "tagSearch" list. Also removes the chip from the list of chip objects
        if (tagsAddedList.includes(tagRemoving)){
            setTagsAddedList(tagsAddedList.filter((tag) => tag !== tagRemoving));
        }
    }

    function toggleSettings() {
        console.log("Settings Button set to: " + !settingsOpen);
        setSettingsOpen(!settingsOpen);
    }

    //Open Close function for editing popup
    function openEditingPost() {
        setTagsAddedList(blogs.find((blog) => blog.blogId === blogId).tags||[]);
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
            tags : tagsAddedList.map((tag) => tag.trim())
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
                            <div>
                                <div id="applyTags">
                                    <input
                                        id = 'tag-search'
                                        type='search'
                                        placeholder='Search for Tags and Apply Avaible Tags' 
                                        value = {tagSearchString}
                                        onChange={(event) => {setTagSearchString(event.target.value); updateTagsSearchChipList(event.target.value);}}
                                    />
                                    {tagsSearchChipsList.length !== 0? (
                                        <div id="found-tags">
                                            {/*Creating a list of tags you can add after searching*/}
                                            {tagsSearchChipsList.map((tag) => (<button 
                                                className="addATagChip"
                                                onClick={() => {addChipToList(tag)}}
                                                >{tag}</button>))}
                                        </div>
                                    )
                                    :(<></>)}
                                </div>
                                <div id = "tag-chip-list">
                                    {tagsAddedList.length !== 0? tagsAddedList.map((tagChip) => (
                                        <div 
                                        className="tagChip" 
                                        onClick={() => {removeChipFromList(tagChip)}}>
                                            <p id="tagName">{tagChip}</p>
                                        </div>)) : (<></>)}
                                </div>
                            </div>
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