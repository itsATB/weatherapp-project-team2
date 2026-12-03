import React, { useEffect, useState } from "react";
import { IoMdSearch } from "react-icons/io";
import { toast } from "react-hot-toast";
import LoadingIndicator from "../LoadingIndicator/LoadingIndicator";
import DisplayWeatherData from "./DisplayWeatherData";
import { getWeatherDataApi } from "../../util/ApiUtil";
import TokenExpirationPage from "../TokenExpirationPage/TokenExpirationPage.jsx";

const WeatherData = ({ currentUser }) => {
  const [data, setData] = useState(null);
  const [location, setLocation] = useState("toronto");
  const [inputValue, setInputValue] = useState("");
  const [animate, setAnimate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [tokenExpired, setTokenExpired] = useState(false);
  const [save, setSave] = useState(false);

  useEffect(() => {
    let active = true;
    let timer;

    setLoading(true);
    getWeatherDataApi(currentUser.token, location, save)
      .then((response) => {
        timer = setTimeout(() => {
          if (active) {
            setData(response.data);
            setLoading(false);
            setTokenExpired(false);
          }
        }, 100);
      })
      .catch((error) => {
        if (active) {
          setLoading(false);
          setErrorMsg(error);
          if (
            error.response?.status === 401 ||
            error.response?.data?.httpStatusCode === 401
          ) {
            setTokenExpired(true);
          }
          console.error(error.message);
        }
      });

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [currentUser.token, location, save]);

  useEffect(() => {
    if (!errorMsg) return undefined;

    const timer = setTimeout(() => {
      setErrorMsg("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [errorMsg]);

  const handleInput = (e) => {
    setInputValue(e.target.value);
  };

  const handleSubmit = (e) => {
    if (inputValue !== "") {
      setLocation(inputValue);
      setSave(true);
    }

    const input = document.querySelector("input");

    if (input.value === "") {
      toast("Please enter a city name");
      setAnimate(true);
      setTimeout(() => {
        setAnimate(false);
      }, 500);
    }

    input.value = "";
    setInputValue("");
    e.preventDefault();
  };
  if (tokenExpired) {
    return <TokenExpirationPage />;
  }
  return (
    <div className="w-full min-h-screen bg-gradientBg bg-no-repeat bg-cover bg-center flex flex-col items-center justify-center px-4 lg:px-0">
      {errorMsg && (
        <div className="w-full max-w-[90vw] lg:max-w-[450px] bg-purple-800 text-white absolute top-2 lg:top-30 p-3 capitalize rounded-md">
          {errorMsg.response?.data?.message || errorMsg.message}
        </div>
      )}
      <form
        onSubmit={handleSubmit}
        className={`${
          animate ? "animate-shake" : "animate-none"
        } h-16 bg-black/30 w-full max-w-[700px] rounded-full backdrop-blur-[32px] mb-10`}
      >
        <div className="h-full relative flex items-center justify-between p-2">
          <input
            value={inputValue}
            onChange={handleInput}
            className="flex-1 bg-transparent outline-none placeholder:text-white text-white text-[15px] font-light pl-6 h-full"
            type="text"
            placeholder="Search by city"
          />
          <button
            type="submit"
            className="bg-purple-700 hover:bg-purple-600 focus:bg-purple-600 w-20 h-12 rounded-full flex justify-center items-center transition"
          >
            <IoMdSearch className="text-2xl text-white" />
          </button>
        </div>
      </form>
      <div className="w-full max-w-[700px] min-h-[584px] text-purple-900">
        {loading ? (
          <div className="w-full h-full flex justify-center items-center">
            <LoadingIndicator />
          </div>
        ) : (
          <DisplayWeatherData apiResponse={data} currentUser={currentUser} />
        )}
      </div>
    </div>
  );
};

export default WeatherData;
