import logo from "./Bookmyshow-logoid.png";
import { useContext } from "react";
import { auth } from '../authentication/firebase';
import './appcontrolbar.css';
import { MovieContext } from "../globalcontext/MovieContextComponent";
import { Link } from "react-router-dom";
import { AuthContext } from "../authentication/authcontext";
export default function AppControlBar() {
    const { selectedLocation, setSelectedLocation } = useContext(MovieContext);
    const { user } = useContext(AuthContext);
    const handleLocationChange = (e) => {
        setSelectedLocation(e.target.value);
    }
    const handleLogout = () => {
        auth.signOut();
    };
    const locations = ['Hyderabad', 'Bengaluru', 'Chennai', 'Kerala', 'Mumbai'];
    return (
        <div className="first-navbar">
            <div className="left-portion" ><Link to="/"><img className="logo" src={logo} alt="BookMyShow logo" /></Link></div>
            
            <div className="right-portion">   <select className="location-select" value={selectedLocation} onChange={(e) => handleLocationChange(e)}>
                {locations.map((location,index)=>(
                    <option key={index} value={location}>
                        {location}
                    </option>
                ))}
            </select>
            {(user) &&
                <button className="button" onClick={handleLogout}>Logout</button>
            } 
            { (!user) &&
                <Link to="login"><button className="button">Login/Signup</button></Link>
            }
            {(user) &&
                <Link  to="/profile"><button className="button">Profile</button></Link>
            }
            </div>
        </div>
    );
}