import './recommendedsection.css';
import { useQueries } from '@tanstack/react-query';
import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { MovieContext } from '../globalcontext/MovieContextComponent';
import Card from './Card.js';
export default function RecommendedSection() {
    const navigate = useNavigate();
    const { setCurrentEvent } = useContext(MovieContext);

    const [movieQuery, eventQuery] = useQueries({
        queries: [
            {
                queryKey: ["allMovies"],
                queryFn: async () => {
                    const res = await fetch(`http://localhost:5001/movies`);
                    if (!res.ok) throw new Error("Failed to fetch movies");
                    return res.json();
                },
            },
            {
                queryKey: ["allEvents"],
                queryFn: async () => {
                    const res = await fetch(`http://localhost:5001/events`);
                    if (!res.ok) throw new Error("Failed to fetch events");
                    return res.json();
                },
            }
        ]
    });

    if (movieQuery.isPending || eventQuery.isPending) return <p>Loading...</p>;
    if (movieQuery.error || eventQuery.error) return <p>Error loading data.</p>;

    const allMovies = movieQuery.data;
    const allEvents = eventQuery.data;

    const handleMovieClick = (movie) => {
        navigate(`/movies/${movie.id}/movie-details`);
    };

    const handleEventClick = (event) => {
        setCurrentEvent(event);
        navigate(`/events/${event.id}/details`);
    };

    return (

        
        <div className="whole-recommended-section">
            <h2>Recommended Movies</h2>
            <div className='rec-group'>
                {allMovies.map(movie => (
                    <Card key={movie.id} image={movie.poster} title={movie.title}
                        subtitle={movie.language} buttonLabel="View Theatres"
                        onClick={() => handleMovieClick(movie)} />
                ))}
            </div>
            <h2>Recommended Events</h2>
            <div className='rec-group'>
                {allEvents.map(event => (
                    <Card key={event.id} image={event.poster} title={event.title}
                        subtitle={event.location} buttonLabel="View Event Details" 
                        onClick={() => handleEventClick(event)} />
                ))}
            </div>
        </div>
    );
}