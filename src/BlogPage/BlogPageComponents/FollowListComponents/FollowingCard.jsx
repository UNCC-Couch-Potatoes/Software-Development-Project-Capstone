import React from 'react';
import './FollowingCard.css';
import { useState, useEffect } from 'react';
import {useBlogs} from '../../BlogsContext.js';

function FollowingCard({userId}) {
    //Set states to be set for the userId data we will grab
    //console.log("Following Card for User: " + userId);
    const {filterId, setFilterId} = useBlogs();
    const [name, setName] = useState(userId ? `User ${userId}` : '');
    const [pfpSource, setPfpSource] = useState("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23ddd'/%3E%3Ccircle cx='32' cy='23' r='12' fill='%23888'/%3E%3Cpath d='M8 64a24 24 0 0148 0' fill='%23888'/%3E%3C/svg%3E");
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');

    async function loadUser(controller) {
            try {
                    const res = await fetch(`/api/user-profiles/${userId}`, {
                    credentials: 'include', signal: controller.signal
                });
                if (!res.ok) throw new Error(await responseError(res, 'Unable to load user for follower card'));
                const data = await res.json();
                if (!controller.signal.aborted) {
                    //Set the user data using states
                    setName(`${data.firstName} ${data.lastName}`);
                    console.log("Loaded User Data for Following Card: " + name);

                    //check the pfp soruce first before setting it, ensure it is valid
                    //console.log(data.profilePicture);
                    if (data.profilePicture != null) setPfpSource(data.profilePicture);
                }
            } catch (err) {
                if (!controller.signal.aborted) setLoadError(err.message);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
    }

    //Get User Data for this Users id 
    useEffect(() => {
        const controller = new AbortController();
        loadUser(controller);
        return () => controller.abort();
    }, []);

    //Function for when user clicks on the card, this will tell the BlogsContext to filter with this id.
    function filterWithId() {
        console.log("Clicked on user: " + userId);
        if (filterId === userId) setFilterId(-1);
        else setFilterId(userId);
    }

    return (
        <div className={filterId === userId ? "followingCardFiltered" : "followingCard"} onClick={filterWithId}>
            
            {loading?
                (<p>Loading Card...</p>) 
                : 
                (<>
                    <img src={pfpSource} alt={name} className="profileIcon"/>
                    <p className="userName">{name}</p>
                    {/*<p className="newPostCount">1{/*TODO: find a way to know what posts were read </p>*/}
                </>)
            }
        </div>
    )
}

export default FollowingCard