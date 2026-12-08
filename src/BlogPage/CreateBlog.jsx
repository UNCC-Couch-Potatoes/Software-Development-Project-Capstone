import React, { useState } from 'react'
import './CreateBlog.css'
import { useBlogs } from './BlogsContext.js';
import PopUpContainer from './PopUpContainer.jsx';
import useResourceTags from '../useResourceTags.js';

function CreateBlog({closeCreateBlog}) {
    const { saveBlog, saving } = useBlogs();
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
    

    async function handleSubmit(e) {
        e.preventDefault();
        if (saving) return;
        const data = new FormData(e.currentTarget);
        const body = {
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
            await saveBlog(body);
            closeCreateBlog();
        } catch (err) {
            setFormError(err.message === 'Failed to fetch'
                ? 'Unable to reach the server. Please try again.' : err.message);
        }
    }
    return (
        <div>
            <PopUpContainer closeFunction={closeCreateBlog}/>
            <div id="blog-creation">
                <form className="blog-form" onSubmit={handleSubmit}>
                    <div className="HeaderBar">
                        <h1>Create a Blog Post</h1>
                        <input 
                            type="submit" 
                            value={saving ? 'Saving...' : 'Submit'}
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
    )
}

export default CreateBlog