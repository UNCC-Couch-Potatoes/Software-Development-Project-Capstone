import React, { useState } from 'react'
import './SearchBar.css'
import { useBlogs } from './BlogsContext';
import useResourceTags from '../useResourceTags';

function SearchBar() {
    const [tagsSearchChipsList, setTagsSearchChipsList] = useState([]);
    const [tagSearchString, setTagSearchString] = useState("");
    const { tagsSearchList, setTagsSearchList, setBlogSearchString, notifySearchChange } = useBlogs();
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
            searchArr = availableTags.filter((tag) => !tagsSearchList.includes(tag) && tag.toLowerCase().includes(search.toLowerCase()));
            //console.log(search);
            //console.log(searchArr);
            setTagsSearchChipsList(searchArr);
        }
    }

    function addChipToList(tagAdding){ 
        //This will take the tag string, add it to the "tagSearch" list, and also add a chip to an array of chips
        //Chips will have a function when clicked to remove themselves and run the "removeChipFromList" to remove themselves from the list
        console.log("attemptiong to add " + tagAdding + " to list.");
        if (!tagsSearchList.includes(tagAdding)){
            console.log("Success!");
            console.log(tagsSearchList.concat([tagAdding]));
            setTagsSearchList(tagsSearchList.concat([tagAdding]));
            notifySearchChange();
        }

        //Reset Tag Search after adding a chip
        setTagSearchString("");
        setTagsSearchChipsList("");
    }
    
    function removeChipFromList(tagRemoving){
        //This will remove the tag string from the "tagSearch" list. Also removes the chip from the list of chip objects
        if (tagsSearchList.includes(tagRemoving)){
            setTagsSearchList(tagsSearchList.filter((tag) => tag !== tagRemoving));
            notifySearchChange();
        }
    }

    return (
        <div id="searchBarContainer">
            <label id = 'post-search-label' for='post-search'>Search for Blogs.</label>
            <input
                id = 'post-search'
                type='search'
                placeholder='Search'
                onChange={(event) => {
                    //TODO: Update the "blogSearchString" at the BlogsContextS
                    setBlogSearchString(event.target.value);
                    notifySearchChange();
                }}
            />

            <label for='applyTags'>Search and apply available tags</label>
            <div id="applyTags">
                <input
                    id = 'tag-search'
                    type='search'
                    placeholder='Search for Tags' 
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
                {tagsSearchList.length !== 0? tagsSearchList.map((tagChip) => (
                    <div 
                    className="tagChip" 
                    onClick={() => {removeChipFromList(tagChip)}}>
                        <p id="tagName">{tagChip}</p>
                    </div>)) : (<></>)}
            </div>
        </div>
        
  )
}

export default SearchBar