import { useContext, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import './theatres.css';
import GenerateCurrentDates from "./generatedates.js";
import TheatresList from "./theatreslist.js";
import { useParams } from "react-router-dom";
import { AuthContext } from "../authentication/authcontext.js";
import ViewReviews from "./viewreviews.js";
import AddReviewPopup from "./addReviewpopup.js";
import Rating from "./rating.js";
import { useQuery } from "@tanstack/react-query";

export default function MovieDetails() {

    const { movieId } = useParams();

    const theatreRef = useRef(null);
    const { user } = useContext(AuthContext);

    const [viewReviews, setViewReviews] = useState(false);
    const [addReview, setAddReview] = useState(false);

    const [isReviewSubmitted, setIsReviewSubmitted] = useState(false);
    const [reviewsData, setReviewsData] = useState([]);


    const fetchRatingData = async () => {
        try {
            const res = await fetch(`http://localhost:5001/reviews/?movieId=${movieId}`);
            const ReviewsData = await res.json();
            setReviewsData(ReviewsData);
        } catch (error) {
            console.error(error);
        }
    }

    useEffect(() => {
        fetchRatingData();
    }, [isReviewSubmitted]);

    const handleViewReviewButton = () => {
        setViewReviews(true);
    };
    const handleCloseReviewsDialog = () => {
        setViewReviews(false);
    };

    const handleAddReviewButton = async () => {
        try {
            if (!user) {
                toast.error("You should login to add a review");
                return;
            }

            const userBookingHistoryResponse = await fetch(`http://localhost:5001/bookings/?type=movie&movie_id=${movieId}&user_id=${user.uid}`);
            const userBookingHistory = await userBookingHistoryResponse.json(); //checking if user saw movie
            console.log(userBookingHistory);
            const userReviewHistoryResponse = await fetch(`http://localhost:5001/reviews/?movieId=${movieId}&userId=${user.uid}`)
            const userReviewHistory = await userReviewHistoryResponse.json(); //checking if user already added review

            if (userReviewHistory.length > 0) {
                toast.error("You already added a review for this movie");
            }
            else {
                if (userBookingHistory.length > 0) {
                    setAddReview(true);
                } else {
                    toast.error("You must book tickets before adding a review");
                }
            }
        }
        catch (error) {
            console.error(error);
            toast.error("Failed to check eligibility");
        }
    };
    const handleCancel = () => {
        setAddReview(false);
    }



    const { isPending, error, data: currentMovieDetails } = useQuery({
        queryKey: ['movieDetails', movieId],
        queryFn: async () => {
            const currMovieResponse = await fetch(`http://localhost:5001/movies?id=${movieId}`);
            const currMovieResponse_json = await currMovieResponse.json();

            return currMovieResponse_json[0];
        }
    });
    if (isPending) return <p>Loading...</p>;
    if (error) return <p>Error: {error.message}</p>;

    return (
        <div>
            {currentMovieDetails ? (
                <>
                    <div className="movie-page">

                        <div className="movie-banner-space" >
                            <div className="movie-banner" style={{ backgroundImage: `url(${currentMovieDetails["background-img"]})` }}></div>
                            <div className="movie-banner-content">
                                <div className="poster-box">
                                    <img src={currentMovieDetails.poster}
                                        alt={currentMovieDetails.title}
                                        className="movie-poster" />
                                    <p style={{ textAlign: "center" }}>in cinemas</p>
                                </div>
                                <div className="movie-info">
                                    <h1 className="movie-title">{currentMovieDetails.title}</h1>
                                    <Rating movieId={currentMovieDetails.id} latestReviewData={reviewsData} />
                                    <div className="movie-languages">
                                        <span className="lang-tag">
                                            {currentMovieDetails.language}
                                        </span>
                                    </div>
                                    <p className="movie-genre">{currentMovieDetails.genre}</p>
                                    <div className="buttons">
                                        <button className="book-btn" onClick={() => theatreRef.current?.scrollIntoView({ behavior: 'smooth' })}>Book tickets</button>
                                        <button className="review-btn" onClick={handleAddReviewButton}>Add a review</button>
                                        <button className="view-reviews-btn" onClick={handleViewReviewButton}>View reviews</button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {addReview &&
                            <AddReviewPopup open={addReview}
                                handleCancel={handleCancel}
                                setAddReview={setAddReview}
                                setIsReviewSubmitted={setIsReviewSubmitted}
                                movieId={movieId}
                            />
                        }
                        <ViewReviews
                            open={viewReviews}
                            onClose={handleCloseReviewsDialog}
                            movieId={movieId}
                        />

                        <div className="movie-description">
                            <h2>About the movie</h2>
                            <p>{currentMovieDetails.description}</p>
                        </div>
                    </div>
                </>) : (
                <p>No movie selected. Please go back to movies.</p>
            )}
            <div ref={theatreRef}>
                <GenerateCurrentDates />
                <TheatresList movieId={movieId}/>
            </div>

        </div>
    );
}