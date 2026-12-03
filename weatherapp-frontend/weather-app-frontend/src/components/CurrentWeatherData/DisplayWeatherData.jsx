import {
  WiBarometer,
  WiCloud,
  WiDaySunny,
  WiDirectionUp,
  WiHumidity,
  WiStrongWind,
  WiSunrise,
  WiSunset,
  WiThermometer,
} from "react-icons/wi";

const formatDateTime = (value) => {
  if (!value) return "--";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  const pad = (part) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
    date.getSeconds(),
  )}`;
};

const formatTime = (value) => {
  if (!value) return "--";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
};

const WeatherMetric = ({ icon: Icon, label, value }) => (
  <div className="flex min-w-0 items-center gap-2 text-xs sm:text-sm">
    <Icon className="shrink-0 text-lg" />
    <span className="whitespace-nowrap">{label}</span>
    <span className="whitespace-nowrap">{value ?? "--"}</span>
  </div>
);

const DisplayWeatherData = ({ apiResponse }) => {
  if (!apiResponse) return null;

  const city = apiResponse.city ?? {};
  const countryCode = city.country?.countryCode;
  const visibility =
    apiResponse.visibility == null
      ? "--"
      : `${(apiResponse.visibility / 1000).toFixed(0)} km`;

  return (
    <div className="mx-auto flex min-h-[500px] w-full max-w-[470px] flex-col rounded-[24px] bg-black/20 p-5 text-purple-900 sm:p-7">
      <div className="flex items-center gap-3">
        {apiResponse.icon ? (
          <img
            alt={apiResponse.description || "Weather"}
            className="h-8 w-8"
            src={`https://openweathermap.org/img/wn/${apiResponse.icon}.png`}
          />
        ) : (
          <WiDaySunny className="text-3xl" />
        )}
        <div>
          <h2 className="text-lg font-medium">
            {city.name}
            {countryCode ? `, ${countryCode}` : ""}
          </h2>
          <p className="text-xs">
            Last Updated: {formatDateTime(apiResponse.updatedOn)}
          </p>
        </div>
      </div>

      <div className="my-8 flex flex-col items-center text-center">
        <div className="flex items-start">
          <span className="text-7xl font-light leading-none sm:text-8xl">
            {Math.round(Number(apiResponse.temp))}
          </span>
          <span className="mt-2 text-xs">°C</span>
        </div>
        <p className="mt-2 text-sm capitalize">{apiResponse.description}</p>
        <p className="text-xs">Cloudiness {apiResponse.cloudsAll ?? "--"} %</p>
      </div>

      <div className="mt-auto grid grid-cols-2 justify-items-center gap-x-3 gap-y-4">
        <WeatherMetric
          icon={WiDirectionUp}
          label="Latitude"
          value={city.latitude}
        />
        <WeatherMetric
          icon={WiDirectionUp}
          label="Longitude"
          value={city.longitude}
        />
        <WeatherMetric icon={WiCloud} label="Visibility" value={visibility} />
        <WeatherMetric
          icon={WiThermometer}
          label="Feels like"
          value={`${Math.round(Number(apiResponse.feelsLike))} °C`}
        />
        <WeatherMetric
          icon={WiHumidity}
          label="Humidity"
          value={`${apiResponse.humidity ?? "--"} %`}
        />
        <WeatherMetric
          icon={WiStrongWind}
          label="Wind Speed"
          value={`${apiResponse.windSpeed ?? "--"} m/s`}
        />
        <WeatherMetric
          icon={WiThermometer}
          label="Min Temp"
          value={`${Math.round(Number(apiResponse.tempMin))} °C`}
        />
        <WeatherMetric
          icon={WiThermometer}
          label="Max Temp"
          value={`${Math.round(Number(apiResponse.tempMax))} °C`}
        />
        <WeatherMetric
          icon={WiSunrise}
          label="Sunrise"
          value={formatTime(apiResponse.sunrise)}
        />
        <WeatherMetric
          icon={WiSunset}
          label="Sunset"
          value={formatTime(apiResponse.sunset)}
        />
        <WeatherMetric
          icon={WiDirectionUp}
          label="Wind Direction"
          value={apiResponse.windDirection ?? "--"}
        />
        <WeatherMetric
          icon={WiBarometer}
          label="Pressure"
          value={`${apiResponse.pressure ?? "--"} hPa`}
        />
        <WeatherMetric
          icon={WiCloud}
          label="Clouds"
          value={`${apiResponse.cloudsAll ?? "--"} %`}
        />
      </div>
    </div>
  );
};

export default DisplayWeatherData;
