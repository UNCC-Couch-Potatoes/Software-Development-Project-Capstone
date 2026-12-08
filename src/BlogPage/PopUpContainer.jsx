import React from 'react'
import './PopUpContainer.css'
import { useBlogs } from './BlogsContext';

function PopUpContainer({closeFunction}) {
    const { saveBlog, saving } = useBlogs();
    return (
        <div className="pop-up-container" onClick={closeFunction}></div>
    )
}

export default PopUpContainer