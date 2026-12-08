import React from 'react'
import './Content.css';

export default function Content({id, header, tags, content, clickFunction}) {
  const charDisplayLimit = 300;
  // //ensure content preview doesnt go above char limit 
  // if (content.length > charLimit) { 
  //     //Slice and add '...' to convey there is more to read
  //     content = content.slice(0, charLimit) + '...';
  // } 

  return (
    <div className='Content' onClick={clickFunction}>
      <h2 className='Header'> {header} </h2>
      <div className='tagsDisplay'>
        {tags.map((tagName) =>  
          (<p className='tagItem'>{tagName}</p>)
        )}
      </div>
      {!(clickFunction != undefined && content.length > charDisplayLimit)?
        (<p className='BlogParagraph'> {content} </p>)
        :
        (
          <div>
            <p className='BlogParagraph'> {content.slice(0, charDisplayLimit)} </p>
            <button className='ReadMore' onClick={clickFunction} >Click to Read More...</button>
          </div>
        )
      }
  </div>
)
}


