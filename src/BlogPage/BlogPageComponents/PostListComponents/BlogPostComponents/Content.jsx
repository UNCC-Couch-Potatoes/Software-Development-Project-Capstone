import React from 'react'
import './Content.css';

export default function Content({id, header, tags, content}) {
  // const charLimit = 100;
  // //ensure content preview doesnt go above char limit 
  // if (content.length > charLimit) { 
  //     //Slice and add '...' to convey there is more to read
  //     content = content.slice(0, charLimit) + '...';
  // } 

  console.log(tags);

  return (
    <div className='Content'>
      <h2 className='Header'> {header} </h2>
      <div className='tagsDisplay'>
        {tags.map((tagName) =>  
          (<p className='tagItem'>{tagName}</p>)
        )}
      </div>
      <p className='BlogParagraph'> {content} </p>
  </div>
)
}


