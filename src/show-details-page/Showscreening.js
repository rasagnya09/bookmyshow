import ChairIcon from '@mui/icons-material/Chair';
import { useState, useEffect } from 'react';
import './showscreening.css';
import { useContext } from 'react';
import { MovieContext } from '../globalcontext/MovieContextComponent';
import { useParams } from "react-router-dom";
import { auth } from '../authentication/firebase';
import { toast } from 'react-toastify';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
export default function Showscreening() {
    const { movieId, theatreId, showId } = useParams();
    const navigate = useNavigate();

    const { movieIsPending, movieError, data: movie } = useQuery({
        queryKey: ['movieDetails', movieId],
        queryFn: async () => {
            const currMovieResponse = await fetch(`http://localhost:5001/movies?id=${movieId}`);
            const currMovieResponse_json = await currMovieResponse.json();

            return currMovieResponse_json[0];
        }
    });

    const { theatreIsPending, theatreError, data: theatre } = useQuery({
        queryKey: ['theatreDetails', theatreId],
        queryFn: async () => {
            const currTheatreResponse = await fetch(`http://localhost:5001/theatres?theatre_id=${theatreId}`);
            const currTheatreResponse_json = await currTheatreResponse.json();

            return currTheatreResponse_json[0];
        }
    });

    const selectedShow = Array.isArray(theatre?.shows)
        ? theatre.shows.find(s => s.id.toString() === showId)
        : null;

    const rows = 14, cols = 20;
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [bookedSeats, setBookedSeats] = useState([]);
    const { currentDate, selectedLocation } = useContext(MovieContext);

    const generateSeatId = (row, col) => `R${row + 1}C${col + 1}`;

    const toggleSeat = (seatId) => {
        if (bookedSeats.includes(seatId)) return; //not able to toggle the booked seats

        setSelectedSeats(prev =>
            prev.includes(seatId) ?
                (prev.filter(seat => seat !== seatId)) : //toggling - removing
                [...prev, seatId] //toggling - adding 
        )
    }
    useEffect(() => {
        const fetchBookedSeats = async () => {
            try {
                const res = await fetch(`http://localhost:5001/bookings?movie_id=${movieId}&theatre_id=${theatreId}&show_time=${selectedShow.time}`);
                const data = await res.json();

                const seats = data.flatMap(b => b.seats);
                setBookedSeats(seats); //setting booked seats on every mount
            } catch (err) {
                console.error("Failed to fetch booked seats", err);
            }
        };

        if (theatre && selectedShow) {
            fetchBookedSeats();
        }
    }, [theatre, selectedShow, setBookedSeats]); //fetching the bookedtickets for every unmount so we will be able to see updated data

    const bookSeats = async () => {
        const bookingData = {
            user_id: auth.currentUser.uid,
            type: "movie",
            movie_id: movie.id,
            movie_name: movie.title,
            theatre_id: theatre.theatre_id,
            theatre_name: theatre.name,
            show_date: currentDate,
            show_time: selectedShow.time,
            seats: selectedSeats,
            location: selectedLocation,
            booking_time: new Date().toISOString()
        };
        try {
            const response = await fetch("http://localhost:5001/bookings", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(bookingData)
            });

            if (response.ok) {
                setBookedSeats(prev => [...prev, ...selectedSeats]);
                toast.success(`Successfully booked seats: ${selectedSeats.join(", ")}`);
                setSelectedSeats([]);
                navigate("/profile");
            } else {
                const errorData = await response.json();
                console.error("Booking failed:", errorData);
                alert("Failed to book seats. Please try again.");
            }
        } catch (error) {
            console.error("Error while booking:", error);
            alert("Server error occurred while booking.");
        }
    };
    if (movieIsPending || theatreIsPending) return <p>Loading...</p>;
    if (movieError) return <p>Error: {movieError.message}</p>;
    if (theatreError) return <p>Error: {theatreError.message}</p>;

    return (
        <div className='seating-wrapper'>
            <table className='seat-table'>
                <tbody>
                    {Array.from({ length: rows }, (_, row) => (
                        <tr key={row}>
                            {Array.from({ length: cols }, (_, col) => {
                                const seatId = generateSeatId(row, col);
                                const isSelected = selectedSeats.includes(seatId);
                                const isBooked = bookedSeats.includes(seatId);
                                //can we move this to onClick/handle
                                return (
                                    <td key={seatId} className="seat-icon-wrapper" onClick={() => toggleSeat(seatId)}>
                                        <ChairIcon
                                            className={`seat-icon
                                                 ${isSelected ? "selected" : ""}
                                                 ${isBooked ? "booked" : ""}`}
                                        />
                                    </td>
                                );
                            })}
                        </tr>

                    ))}
                </tbody>
            </table>
            <div className="booking-controls">
                <button className="book-button" onClick={bookSeats} disabled={selectedSeats.length === 0}>
                    {selectedSeats.length === 0 ? "Select seats" : "Book seats"}
                </button>

            </div>

        </div>
    );
}
