import './eventdetails.css';
import { useContext, useRef, useState } from 'react';
import { MovieContext } from '../globalcontext/MovieContextComponent';
import { toast } from 'react-toastify';
import { auth } from '../authentication/firebase';
import { AiOutlineCalendar } from "react-icons/ai";
import { FaRegClock } from "react-icons/fa6";
import { IoLocationOutline } from "react-icons/io5";
import { SlPeople } from "react-icons/sl";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
export default function EventDetails() {
    const { selectedLocation } = useContext(MovieContext);

    const ticketInputRef = useRef();
    const { eventId } = useParams();
    const queryClient = useQueryClient();
    const [isBooking, setIsBooking] = useState(false);
    const navigate=useNavigate();

    const { isPending, error, data: currentEvent } = useQuery({
        queryKey: ['eventDetails', eventId],
        queryFn: async () => {
            const currEventResponse = await fetch(`http://localhost:5001/events?id=${eventId}`);
            const currEventResponse_json = await currEventResponse.json();
            return currEventResponse_json[0];
        }
    });

    const bookTicketsMutation = useMutation({
        mutationFn: async (ticketstobebooked) => {
            setIsBooking(true);

            const patchRes = await fetch(`http://localhost:5001/events/${currentEvent.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    availableTickets: currentEvent.availableTickets - ticketstobebooked
                })

            });
            if (!patchRes.ok) {
                throw new Error("Failed to update tickets in the backend events api");
            }

            const bookingData = {
                user_id: auth.currentUser.uid,
                type: "event",
                event_id: currentEvent.id,
                event_title: currentEvent.title,
                event_type: currentEvent.type,
                time: currentEvent.time,
                seats: ticketstobebooked,
                location: selectedLocation,
                booking_time: new Date().toISOString()
            };
            const postRes = await fetch("http://localhost:5001/bookings", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(bookingData)
            });

            if (!postRes.ok) {
                const errorData = await postRes.json();
                console.error("Booking log failed:", errorData);
                toast.error("Booking was updated but logging failed.");
            }

            return ticketstobebooked;

        },
        onSuccess: (bookedTickets) => {
            toast.success(`Successfully booked ${bookedTickets} tickets.`);
            ticketInputRef.current.value = '';
            queryClient.invalidateQueries(['eventDetails', eventId]);
            navigate('/profile');
        },
        onError: (err) => {
            console.error("Error while booking:", error);
            toast.error("Error occurred while booking.");
        },
        onSettled: () => {
            setIsBooking(false);
        }
    })



    const handleClick = async (e) => {
        e.preventDefault();

        const ticketstobebooked = parseInt(ticketInputRef.current.value);

        if (isNaN(ticketstobebooked) || ticketstobebooked <= 0) {
            toast.error("Please enter a valid number of tickets.");
            return;
        }
        if (ticketstobebooked > currentEvent.availableTickets) {
            toast.error(`Only ${currentEvent.availableTickets} are available`);
            return;
        }
        bookTicketsMutation.mutate(ticketstobebooked);
    };

    if (isPending) return <p>Loading...</p>;
    if (error) return <p>Error: {error.message}</p>;

    return (
        <div className="event-details">
            <div className='left'><img className="image" src={currentEvent.poster} alt="event picture" /></div>
            <div className='right'>
                <div className="booking-box">
                    <h1 className='title'>{currentEvent.title}</h1>
                    <p style={{ fontSize: "25px" }}>About Event</p>
                    <p className='description'>{currentEvent.description}</p>
                    <div className="booking-details-box">
                        <div className='details-with-icons'>
                            <div className='each-detail'>
                                <AiOutlineCalendar /> {currentEvent.date}
                            </div>
                            <div className='each-detail' >
                                <FaRegClock /> {currentEvent.time}
                            </div>
                            <div className='each-detail'>
                                <SlPeople /> Age Limit - 16 yrs+
                            </div>
                            <div className='each-detail'>
                                <IoLocationOutline /> {currentEvent.location}
                            </div>
                        </div>
                        <h2 style={{ color: " #f84464" }}>Available tickets {currentEvent.availableTickets}</h2>
                        <label htmlFor='tickets-to-be-booked'>Number of tickets to book: </label>
                        <input type="number" id="tickets-to-be-booked" name="tickets" ref={ticketInputRef} />
                        <button onClick={handleClick} className="book-button" disabled={isBooking}>{isBooking? "Booking...":"Book Ticket"}</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
