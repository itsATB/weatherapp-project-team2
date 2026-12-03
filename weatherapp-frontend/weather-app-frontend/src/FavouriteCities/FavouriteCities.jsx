import { useCallback, useEffect, useState } from "react";
import { getFavouriteCitiesApi } from "../util/ApiUtil";
import LoadingIndicator from "../components/LoadingIndicator/LoadingIndicator";
import TokenExpirationPage from "../components/TokenExpirationPage/TokenExpirationPage.jsx";
import DisplayFavouriteCity from "./DisplayFavouriteCity";
import NoFavouriteCityPresent from "./NoFavouriteCityPresent";

const FavouriteCities = ({ currentUser }) => {
  const [favouriteCities, setFavouriteCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tokenExpired, setTokenExpired] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const loadFavouriteCities = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const response = await getFavouriteCitiesApi(currentUser.token);
      if (!Array.isArray(response?.favouriteCities)) {
        throw new Error("The favourite cities response was invalid.");
      }
      setFavouriteCities(response.favouriteCities);
      setTokenExpired(false);
    } catch (error) {
      if (
        error.response?.status === 401 ||
        error.response?.data?.httpStatusCode === 401
      ) {
        setTokenExpired(true);
      } else {
        setErrorMessage(
          error.response?.data?.message ||
            error.message ||
            "Unable to load favourite cities.",
        );
      }
    } finally {
      setLoading(false);
    }
  }, [currentUser.token]);

  useEffect(() => {
    loadFavouriteCities();
  }, [loadFavouriteCities]);

  if (loading) return <LoadingIndicator />;
  if (tokenExpired) return <TokenExpirationPage />;
  if (errorMessage) {
    return (
      <div
        className="mx-auto max-w-2xl p-8 text-center text-red-700"
        role="alert"
      >
        <p>{errorMessage}</p>
        <button
          type="button"
          onClick={loadFavouriteCities}
          className="mt-4 rounded-md bg-purple-700 px-4 py-2 text-white hover:bg-purple-600"
        >
          Retry
        </button>
      </div>
    );
  }
  if (favouriteCities.length === 0) return <NoFavouriteCityPresent />;

  return (
    <section className="mx-auto grid w-full max-w-screen-2xl grid-cols-1 gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">
      {favouriteCities.map((favouriteCity) => (
        <DisplayFavouriteCity
          key={favouriteCity.favouriteCityId}
          favouriteCity={favouriteCity}
          currentUser={currentUser}
          loadOnDelete={loadFavouriteCities}
          onTokenExpired={() => setTokenExpired(true)}
        />
      ))}
    </section>
  );
};

export default FavouriteCities;
