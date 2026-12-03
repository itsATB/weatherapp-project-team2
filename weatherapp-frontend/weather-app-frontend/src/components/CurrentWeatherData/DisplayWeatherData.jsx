import { useCallback, useEffect, useState } from "react";
import { BsEye, BsWater, BsThermometer, BsWind } from "react-icons/bs";
import { FaRegStar, FaStar } from "react-icons/fa";
import { toast } from "react-hot-toast";
import {
  WiCelsius,
  WiSunrise,
  WiSunset,
  WiWindDeg,
  WiBarometer,
  WiDegrees,
} from "react-icons/wi";
import { TbWorldLatitude, TbWorldLongitude } from "react-icons/tb";
import {
  createFavouriteCityApi,
  getFavouriteCitiesApi,
} from "../../util/ApiUtil";

const DisplayWeatherData = ({ apiResponse, currentUser }) => {
  const [favouriteCities, setFavouriteCities] = useState([]);
  const [isFavourite, setIsFavourite] = useState(false);
  const [addingFavourite, setAddingFavourite] = useState(false);
  const [briefing, setBriefing] = useState(null);
  const [briefingLoading, setBriefingLoading] = useState(false);
  const [briefingError, setBriefingError] = useState("");
  const [weatherFact, setWeatherFact] = useState("");
  const [weatherFactLoading, setWeatherFactLoading] = useState(false);
  const [weatherFactError, setWeatherFactError] = useState("");
  const [activityPreference, setActivityPreference] = useState("outdoor");
  const [activitySuggestions, setActivitySuggestions] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityError, setActivityError] = useState("");
  const [loadingFavourites, setLoadingFavourites] = useState(
    Boolean(currentUser?.token),
  );

  const fetchFavouriteCities = useCallback(async () => {
    if (!currentUser?.token) return [];

    const response = await getFavouriteCitiesApi(currentUser.token);
    if (!Array.isArray(response?.favouriteCities)) {
      throw new Error("The favourite cities response was invalid.");
    }
    return response.favouriteCities;
  }, [currentUser?.token]);

  useEffect(() => {
    let active = true;

    const loadFavouriteCities = async () => {
      setLoadingFavourites(true);
      try {
        const cities = await fetchFavouriteCities();
        if (active) setFavouriteCities(cities);
      } catch (error) {
        if (active) console.error(error.message);
      } finally {
        if (active) setLoadingFavourites(false);
      }
    };

    loadFavouriteCities();
    return () => {
      active = false;
    };
  }, [fetchFavouriteCities]);

  useEffect(() => {
    const cityId = apiResponse?.city?.cityId;
    setIsFavourite(
      Boolean(
        cityId &&
        favouriteCities.some(
          (favouriteCity) => favouriteCity.city?.cityId === cityId,
        ),
      ),
    );
  }, [apiResponse?.city?.cityId, favouriteCities]);

  const handleAddFavouriteCity = async () => {
    const cityId = apiResponse?.city?.cityId;
    if (
      !currentUser?.token ||
      !cityId ||
      isFavourite ||
      addingFavourite ||
      loadingFavourites
    ) {
      return;
    }

    setAddingFavourite(true);
    try {
      await createFavouriteCityApi(currentUser.token, cityId);
      setIsFavourite(true);
      toast.success(
        "The city has been added to your favorites. You can now view it on your favourite cities page!",
      );
      try {
        setFavouriteCities(await fetchFavouriteCities());
      } catch (error) {
        console.error(error.message);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      if (
        typeof errorMessage === "string" &&
        errorMessage
          .toLowerCase()
          .includes("maximum number of favourite cities")
      ) {
        toast.error(
          `Favourite cities limit reached (${favouriteCities.length}).`,
        );
      } else {
        console.error(error.message);
        toast.error(errorMessage || "Unable to add city to favourites.");
      }
    } finally {
      setAddingFavourite(false);
    }
  };

  const handleGenerateBriefing = async () => {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    if (!apiKey) {
      setBriefingError(
        "OpenAI API key is missing. Add VITE_OPENAI_API_KEY to .env.local and restart the frontend.",
      );
      return;
    }

    setBriefingLoading(true);
    setBriefingError("");
    setBriefing(null);

    try {
      const response = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content:
                  'Create a concise weather briefing using only the supplied weather data. Return JSON with string fields "summary" and "tip". The summary should be one or two short sentences, and the tip should be one practical suggestion.',
              },
              {
                role: "user",
                content: JSON.stringify({
                  city: `${apiResponse.city.name}, ${apiResponse.city.country.countryCode}`,
                  temperatureCelsius: apiResponse.temp,
                  feelsLikeCelsius: apiResponse.feelsLike,
                  conditions: apiResponse.description,
                  lowCelsius: apiResponse.tempMin,
                  highCelsius: apiResponse.tempMax,
                  humidityPercent: apiResponse.humidity,
                  windSpeedMetersPerSecond: apiResponse.windSpeed,
                  cloudinessPercent: apiResponse.cloudsAll,
                  visibilityMeters: apiResponse.visibility,
                }),
              },
            ],
          }),
        },
      );

      const responseData = await response.json();
      if (!response.ok) {
        throw new Error(
          responseData.error?.message ||
            `OpenAI request failed with status ${response.status}.`,
        );
      }

      const content = responseData.choices?.[0]?.message?.content;
      if (typeof content !== "string" || !content) {
        throw new Error("OpenAI returned an empty weather briefing.");
      }

      const parsedBriefing = JSON.parse(content);
      if (
        typeof parsedBriefing.summary !== "string" ||
        typeof parsedBriefing.tip !== "string"
      ) {
        throw new Error("OpenAI returned an invalid weather briefing.");
      }

      setBriefing(parsedBriefing);
    } catch (error) {
      setBriefingError(
        error.message || "Unable to generate a weather briefing.",
      );
    } finally {
      setBriefingLoading(false);
    }
  };

  const handleGenerateWeatherFact = async () => {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    if (!apiKey) {
      setWeatherFactError(
        "OpenAI API key is missing. Add VITE_OPENAI_API_KEY to .env.local and restart the frontend.",
      );
      return;
    }

    setWeatherFactLoading(true);
    setWeatherFactError("");
    setWeatherFact("");

    try {
      const response = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content:
                  "Share one short, interesting, scientifically accurate fact related to the supplied current weather. Keep it to one or two sentences and do not invent measurements or claim a forecast that is not provided.",
              },
              {
                role: "user",
                content: JSON.stringify({
                  city: `${apiResponse.city.name}, ${apiResponse.city.country.countryCode}`,
                  temperatureCelsius: apiResponse.temp,
                  feelsLikeCelsius: apiResponse.feelsLike,
                  conditions: apiResponse.description,
                  humidityPercent: apiResponse.humidity,
                  windSpeedMetersPerSecond: apiResponse.windSpeed,
                  cloudinessPercent: apiResponse.cloudsAll,
                  visibilityMeters: apiResponse.visibility,
                }),
              },
            ],
          }),
        },
      );

      const responseData = await response.json();
      if (!response.ok) {
        throw new Error(
          responseData.error?.message ||
            `OpenAI request failed with status ${response.status}.`,
        );
      }

      const content = responseData.choices?.[0]?.message?.content;
      if (typeof content !== "string" || !content.trim()) {
        throw new Error("OpenAI returned an empty weather fact.");
      }

      setWeatherFact(content.trim());
    } catch (error) {
      setWeatherFactError(
        error.message || "Unable to generate a weather fact.",
      );
    } finally {
      setWeatherFactLoading(false);
    }
  };

  const handleSuggestActivities = async () => {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    if (!apiKey) {
      setActivityError(
        "OpenAI API key is missing. Add VITE_OPENAI_API_KEY to .env.local and restart the frontend.",
      );
      return;
    }

    setActivityLoading(true);
    setActivityError("");
    setActivitySuggestions([]);

    try {
      const response = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content:
                  'Suggest three simple activities suited to the supplied current weather and the user\'s indoor/outdoor preference. Return JSON with a "suggestions" array of short strings. Do not invent weather conditions.',
              },
              {
                role: "user",
                content: JSON.stringify({
                  preference: activityPreference,
                  weather: {
                    city: `${apiResponse.city.name}, ${apiResponse.city.country.countryCode}`,
                    temperatureCelsius: apiResponse.temp,
                    feelsLikeCelsius: apiResponse.feelsLike,
                    conditions: apiResponse.description,
                    humidityPercent: apiResponse.humidity,
                    windSpeedMetersPerSecond: apiResponse.windSpeed,
                    cloudinessPercent: apiResponse.cloudsAll,
                    visibilityMeters: apiResponse.visibility,
                  },
                }),
              },
            ],
          }),
        },
      );

      const responseData = await response.json();
      if (!response.ok) {
        throw new Error(
          responseData.error?.message ||
            `OpenAI request failed with status ${response.status}.`,
        );
      }

      const content = responseData.choices?.[0]?.message?.content;
      if (typeof content !== "string" || !content) {
        throw new Error("OpenAI returned no activity suggestions.");
      }

      const parsedResponse = JSON.parse(content);
      if (
        !Array.isArray(parsedResponse.suggestions) ||
        parsedResponse.suggestions.length === 0 ||
        !parsedResponse.suggestions.every(
          (suggestion) => typeof suggestion === "string" && suggestion.trim(),
        )
      ) {
        throw new Error("OpenAI returned invalid activity suggestions.");
      }

      setActivitySuggestions(parsedResponse.suggestions);
    } catch (error) {
      setActivityError(
        error.message || "Unable to generate activity suggestions.",
      );
    } finally {
      setActivityLoading(false);
    }
  };

  if (!apiResponse) return null;

  let iconCode = apiResponse.icon;
  let iconUrl = "http://openweathermap.org/img/w/" + iconCode + ".png";
  return (
    <div>
      {
        <div className="flex items-center justify-between gap-x-5">
          <div className="flex items-center gap-x-5">
            {/* icon */}
            <div className="text-[87px]">
              <img src={iconUrl} alt={apiResponse.description || "Weather"} />
            </div>
            <div>
              {/* city name, country code */}
              <div className="text-2xl font-semibold">
                {apiResponse.city.name}, {apiResponse.city.country.countryCode}
              </div>
              {/* date */}
              <div>Last Updated: {apiResponse.updatedOn}</div>
            </div>
          </div>
          {currentUser?.token && apiResponse.city?.cityId && (
            <button
              type="button"
              onClick={handleAddFavouriteCity}
              disabled={isFavourite || addingFavourite || loadingFavourites}
              aria-label={
                isFavourite
                  ? "City is already in favourites"
                  : "Add city to favourites"
              }
              aria-pressed={isFavourite}
              title={
                isFavourite ? "Already in favourites" : "Add to favourites"
              }
              className="shrink-0 text-4xl transition hover:scale-110 disabled:cursor-default"
            >
              {isFavourite ? (
                <FaStar className="text-yellow-400" />
              ) : (
                <FaRegStar className="text-white hover:text-yellow-300" />
              )}
            </button>
          )}
        </div>
      }
      {
        <div className="my-20">
          <div className="flex justify-center items-center">
            {/* temp */}
            <div className="text-[144px] leading-none font-light">
              {parseInt(apiResponse.temp)}
            </div>
            {/* celsius icon */}
            <div className="text-6xl">
              <WiCelsius />
            </div>
          </div>
          {/* weather description */}
          <div className="capitalize text-center">
            {apiResponse.description}
            <br />
            {/* weather cloudiness */}
            Cloudiness {apiResponse.cloudsAll} %
          </div>
        </div>
      }
      {
        <div className="max-w-[378px] mx-auto flex flex-col gap-y-6">
          <div className="flex justify-between">
            <div className="flex items-center gap-x-2">
              {/* latitude icon */}
              <div className="text-[20px]">
                <TbWorldLatitude />
              </div>
              <div>
                {/* Latitude */}
                Latitude{" "}
                <span className="ml-2">{apiResponse.city.latitude} </span>
              </div>
            </div>
            <div className="flex items-center gap-x-2">
              {/* longitude icon */}
              <div className="text-[20px]">
                <TbWorldLongitude />
              </div>
              <div className="flex">
                {/* Longitude */}
                Longitude{" "}
                <span className="ml-2">{apiResponse.city.longitude}</span>
              </div>
            </div>
          </div>
          <div className="flex justify-between">
            <div className="flex items-center gap-x-2">
              {/* Visibility icon */}
              <div className="text-[20px]">
                <BsEye />
              </div>
              <div>
                {/* Visibility */}
                Visibility{" "}
                <span className="ml-2">{apiResponse.visibility / 1000} km</span>
              </div>
            </div>
            <div className="flex items-center gap-x-2">
              {/* icon */}
              <div className="text-[20px]">
                <BsThermometer />
              </div>
              <div className="flex">
                {/* Feels Like */}
                Feels like
                <div className="flex ml-2 text-3xl">
                  {parseInt(apiResponse.feelsLike)}
                  <WiCelsius />
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-between">
            <div className="flex items-center gap-x-2">
              {/* icon */}
              <div className="text-[20px]">
                <BsWater />
              </div>
              <div>
                {/* Humidity */}
                Humidity
                <span className="ml-2">{apiResponse.humidity} %</span>
              </div>
            </div>
            <div className="flex items-center gap-x-2">
              {/* icon */}
              <div className="text-[20px]">
                <BsWind />
              </div>
              <div>
                {/* Wind Speed*/}
                Wind Speed{" "}
                <span className="ml-2">{apiResponse.windSpeed} m/s</span>
              </div>
            </div>
          </div>
          <div className="flex justify-between">
            <div className="flex items-center gap-x-2">
              {/* icon */}
              <div className="text-[20px]">
                <BsThermometer />
              </div>
              <div className="flex">
                {/* Min Temp */}
                Min Temp
                <div className="flex ml-2 text-3xl">
                  {parseInt(apiResponse.tempMin)}
                  <WiCelsius />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-x-2">
              {/* icon */}
              <div className="text-[20px]">
                <BsThermometer />
              </div>
              <div className="flex">
                {/* Max Temp */}
                Max Temp
                <div className="flex ml-2 text-3xl">
                  {parseInt(apiResponse.tempMax)}
                  <WiCelsius />
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-between">
            <div className="flex items-center gap-x-2">
              {/* icon */}
              <div className="text-[20px]">
                <WiSunrise />
              </div>
              <div className="flex">
                {/* Sunrise*/}
                Sunrise
                <div className="flex ml-2 text-1xl">
                  {new Date(apiResponse.sunrise).toLocaleTimeString()}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-x-2">
              {/* icon */}
              <div className="text-[20px]">
                <WiSunset />
              </div>
              <div className="flex">
                {/* Sunset */}
                Sunset
                <div className="flex ml-2 text-1xl">
                  {new Date(apiResponse.sunset).toLocaleTimeString()}
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-between">
            <div className="flex items-center gap-x-2">
              {/* icon */}
              <div className="text-[20px]">
                <WiWindDeg />
              </div>
              <div className="flex">
                {/* Wind direction */}
                Wind Direction
                <div className="flex ml-2 text-1xl">
                  {apiResponse.windDirection}
                  <div className="text-3xl">
                    <WiDegrees />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-x-2">
              {/* icon */}
              <div className="text-[20px]">
                <WiBarometer />
              </div>
              <div className="flex">
                {/* Pressure */}
                Pressure
                <div className="flex ml-2 text-1xl">
                  {apiResponse.pressure} hPa
                </div>
              </div>
            </div>
          </div>
        </div>
      }
      <section
        aria-labelledby="weather-briefing-title"
        className="max-w-[500px] mx-auto mt-8 rounded-xl bg-black/30 p-5 text-white backdrop-blur"
      >
        <h2 id="weather-briefing-title" className="text-xl font-semibold">
          AI Weather Briefing
        </h2>
        <p className="mt-1 text-sm text-white/80">
          Get a short summary and practical tip for {apiResponse.city.name}.
        </p>
        <button
          type="button"
          onClick={handleGenerateBriefing}
          disabled={briefingLoading}
          className="mt-4 rounded-lg bg-purple-700 px-4 py-2 font-medium transition hover:bg-purple-600 disabled:cursor-wait disabled:opacity-70"
        >
          {briefingLoading ? "Generating..." : "Generate briefing"}
        </button>
        {briefingLoading && (
          <p role="status" className="mt-3 text-sm">
            Generating your weather briefing...
          </p>
        )}
        {briefingError && (
          <p role="alert" className="mt-3 text-sm text-red-200">
            {briefingError}
          </p>
        )}
        {briefing && (
          <div aria-live="polite" className="mt-4 space-y-3">
            <p>
              <span className="font-semibold">Summary: </span>
              {briefing.summary}
            </p>
            <p>
              <span className="font-semibold">Tip: </span>
              {briefing.tip}
            </p>
          </div>
        )}
      </section>
      <section
        aria-labelledby="weather-fact-title"
        className="max-w-[500px] mx-auto mt-4 rounded-xl bg-black/30 p-5 text-white backdrop-blur"
      >
        <h2 id="weather-fact-title" className="text-xl font-semibold">
          Weather Fact
        </h2>
        <p className="mt-1 text-sm text-white/80">
          Discover a fact related to the current weather in{" "}
          {apiResponse.city.name}.
        </p>
        <button
          type="button"
          onClick={handleGenerateWeatherFact}
          disabled={weatherFactLoading}
          className="mt-4 rounded-lg bg-purple-700 px-4 py-2 font-medium transition hover:bg-purple-600 disabled:cursor-wait disabled:opacity-70"
        >
          {weatherFactLoading ? "Finding a fact..." : "Get a weather fact"}
        </button>
        {weatherFactLoading && (
          <p role="status" className="mt-3 text-sm">
            Finding a weather fact...
          </p>
        )}
        {weatherFactError && (
          <p role="alert" className="mt-3 text-sm text-red-200">
            {weatherFactError}
          </p>
        )}
        {weatherFact && (
          <p aria-live="polite" className="mt-4">
            {weatherFact}
          </p>
        )}
      </section>
      <section
        aria-labelledby="weather-activities-title"
        className="max-w-[500px] mx-auto mt-4 rounded-xl bg-black/30 p-5 text-white backdrop-blur"
      >
        <h2 id="weather-activities-title" className="text-xl font-semibold">
          Weather-Based Activities
        </h2>
        <p className="mt-1 text-sm text-white/80">
          Choose a preference to get ideas for {apiResponse.city.name}.
        </p>
        <label
          htmlFor="activity-preference"
          className="mt-4 block text-sm font-medium"
        >
          Activity preference
        </label>
        <select
          id="activity-preference"
          value={activityPreference}
          onChange={(event) => setActivityPreference(event.target.value)}
          className="mt-1 rounded-lg border border-white/30 bg-purple-950 px-3 py-2 text-white"
        >
          <option value="outdoor">Outdoor</option>
          <option value="indoor">Indoor</option>
        </select>
        <button
          type="button"
          onClick={handleSuggestActivities}
          disabled={activityLoading}
          className="ml-3 mt-4 rounded-lg bg-purple-700 px-4 py-2 font-medium transition hover:bg-purple-600 disabled:cursor-wait disabled:opacity-70"
        >
          {activityLoading ? "Finding activities..." : "Suggest activities"}
        </button>
        {activityLoading && (
          <p role="status" className="mt-3 text-sm">
            Finding activities for this weather...
          </p>
        )}
        {activityError && (
          <p role="alert" className="mt-3 text-sm text-red-200">
            {activityError}
          </p>
        )}
        {activitySuggestions.length > 0 && (
          <ul aria-live="polite" className="mt-4 list-disc space-y-2 pl-5">
            {activitySuggestions.map((suggestion, index) => (
              <li key={`${index}-${suggestion}`}>{suggestion}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default DisplayWeatherData;
