import { useState } from "react";
import { MdDeleteOutline } from "react-icons/md";
import { TbWorldLatitude, TbWorldLongitude } from "react-icons/tb";
import { deleteFavouriteCityApi } from "../util/ApiUtil";

const formatDate = (value) => {
  if (!value) return "--";

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
};

const DisplayFavouriteCity = ({
  favouriteCity,
  currentUser,
  loadOnDelete,
  onTokenExpired,
}) => {
  const [deleting, setDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const city = favouriteCity?.city;

  if (!city) return null;

  const handleDelete = async () => {
    setDeleting(true);
    setErrorMessage("");

    try {
      await deleteFavouriteCityApi(
        currentUser.token,
        favouriteCity.favouriteCityId,
      );
      await loadOnDelete();
    } catch (error) {
      if (
        error.response?.status === 401 ||
        error.response?.data?.httpStatusCode === 401
      ) {
        onTokenExpired();
      } else {
        setErrorMessage(
          error.response?.data?.message ||
            error.message ||
            "Unable to delete city.",
        );
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <article className="rounded-2xl bg-black/20 p-6 text-purple-900 shadow-lg backdrop-blur-[80px]">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">
            {city.name}
            {city.country?.countryCode ? `, ${city.country.countryCode}` : ""}
          </h2>
          <p className="mt-2 text-sm">
            Last Updated:{" "}
            {formatDate(favouriteCity.updatedOn ?? favouriteCity.createdOn)}
          </p>
        </div>
        {typeof loadOnDelete === "function" && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            aria-label={`Remove ${city.name} from favourites`}
            className="flex shrink-0 items-center gap-2 rounded-full bg-purple-700 px-4 py-2 text-sm text-white transition hover:bg-purple-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <MdDeleteOutline className="text-xl" />
            {deleting ? "Removing..." : "Remove"}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-2">
          <TbWorldLatitude className="shrink-0 text-xl" />
          <span>Latitude: {city.latitude ?? "--"}</span>
        </div>
        <div className="flex items-center gap-2">
          <TbWorldLongitude className="shrink-0 text-xl" />
          <span>Longitude: {city.longitude ?? "--"}</span>
        </div>
      </div>

      {errorMessage && (
        <p className="mt-4 text-sm text-red-700" role="alert">
          {errorMessage}
        </p>
      )}
    </article>
  );
};

export default DisplayFavouriteCity;
