import { Routes, Route} from "react-router-dom";
import Signup from "./authentication/signup.js";
import Login from "./authentication/login.js";
import Home from "./homepage/home.js";
import Movies from "./allmovies/movies.js";
import MovieDetails from "./movie-details/currentmoviedetails.js";
import Showscreening from './show-details-page/Showscreening.js';
import RecommendedSection from './homepage/recommendedsection.js';
import Profile from './profile/profile.js';
import Events from "./allevents/events.js";
import ManageEvent from './manage-event/ManageEvent.js';
import EventDetails from './event-details/eventdetails.js';
import ProtectedRoute from './authentication/protectedroute.js';
import NotFound from './homepage/notfound.js';

function App() {

  
  return (

    <Routes>

      <Route path="/" element={<Home />} >
        <Route index element={<RecommendedSection />} />
        <Route path="movies" element={<Movies />} />
        <Route path="movies/:movieId/movie-details" element={<MovieDetails />} />
        <Route path="movies/:movieId/movie-details/:theatreId/shows/:showId" element={<ProtectedRoute><Showscreening /></ProtectedRoute>} />
        <Route path="events" element={<Events />}></Route>
        <Route path="events/:eventId/details" element={<EventDetails />}></Route>
        <Route path="manage-event" element={<ManageEvent />}></Route>
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route path="*" element={<NotFound />} />

    </Routes>
  );
}
export default App;
