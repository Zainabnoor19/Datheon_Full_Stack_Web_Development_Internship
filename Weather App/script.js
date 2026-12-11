
 // OPEN-METEO WEATHER API
// NO API KEY REQUIRED


// GET HTML ELEMENTS

const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const loader = document.getElementById("loader");
const message = document.getElementById("message");
const weatherContent = document.getElementById("weatherContent");

const forecastList = document.getElementById("forecastList");


// GET WEATHER DESCRIPTION

function getWeatherDescription(code) {

  const weatherConditions = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Freezing drizzle",
    57: "Heavy freezing drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Freezing rain",
    67: "Heavy freezing rain",
    71: "Slight snowfall",
    73: "Moderate snowfall",
    75: "Heavy snowfall",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with hail",
    99: "Heavy thunderstorm with hail"
  };

  return weatherConditions[code] || "Unknown weather";
}


// WEATHER ICONS

function getWeatherIcon(code, isDay = 1) {

  if (code === 0) {
    return isDay ? "fa-sun" : "fa-moon";
  }

  if (code === 1 || code === 2) {
    return isDay ? "fa-cloud-sun" : "fa-cloud-moon";
  }

  if (code === 3) {
    return "fa-cloud";
  }

  if (code === 45 || code === 48) {
    return "fa-smog";
  }

  if (code >= 51 && code <= 67) {
    return "fa-cloud-rain";
  }

  if (code >= 71 && code <= 77) {
    return "fa-snowflake";
  }

  if (code >= 80 && code <= 82) {
    return "fa-cloud-showers-heavy";
  }

  if (code === 85 || code === 86) {
    return "fa-snowflake";
  }

  if (code >= 95) {
    return "fa-cloud-bolt";
  }

  return "fa-cloud-sun";
}


// CHANGE BACKGROUND BASED ON WEATHER

function changeBackground(code, isDay) {

  document.body.classList.remove(
    "sunny",
    "cloudy",
    "rainy",
    "night"
  );

  if (!isDay) {

    document.body.classList.add("night");

  } else if (
    (code >= 51 && code <= 67) ||
    (code >= 80 && code <= 82) ||
    code >= 95
  ) {

    document.body.classList.add("rainy");

  } else if (
    code === 2 ||
    code === 3 ||
    code === 45 ||
    code === 48
  ) {

    document.body.classList.add("cloudy");

  } else {

    document.body.classList.add("sunny");

  }
}


// SHOW LOADING SPINNER

function showLoader() {

  loader.hidden = false;
  weatherContent.hidden = true;

  message.classList.remove("show");

  searchBtn.disabled = true;

}


// HIDE LOADING SPINNER

function hideLoader() {

  loader.hidden = true;
  searchBtn.disabled = false;

}


// SHOW ERROR MESSAGE

function showError(text) {

  message.textContent = text;
  message.classList.add("show");

}


// GET CITY COORDINATES

async function getCityCoordinates(city) {

  const geoURL =
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

  const response = await fetch(geoURL);

  if (!response.ok) {
    throw new Error("Unable to search for this city.");
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Please enter a valid city name.");
  }

  return data.results[0];

}


// FETCH WEATHER DATA

async function getWeather(city) {

  showLoader();

  try {

    // GET CITY LOCATION

    const location = await getCityCoordinates(city);

    const latitude = location.latitude;
    const longitude = location.longitude;


    // WEATHER API URL

    const weatherURL =
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,surface_pressure,visibility&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=6&wind_speed_unit=ms`;


    // FETCH WEATHER DATA

    const response = await fetch(weatherURL);

    if (!response.ok) {
      throw new Error("Unable to load weather data. Please try again.");
    }

    const data = await response.json();


    // DISPLAY WEATHER

    displayCurrentWeather(data, location);

    displayForecast(data);

    weatherContent.hidden = false;


  } catch (error) {

    console.error("Weather Error:", error);

    if (error.message === "Failed to fetch") {

      showError("Network error. Please check your internet connection.");

    } else {

      showError(
        error.message || "Something went wrong. Please try again."
      );

    }

  } finally {

    hideLoader();

  }

}


// DISPLAY CURRENT WEATHER

function displayCurrentWeather(data, location) {

  const current = data.current;

  const condition = current.weather_code;

  const isDay = current.is_day;


  // CITY NAME

  document.getElementById("cityName").textContent =
    `${location.name}, ${location.country}`;


  // CURRENT DATE

  const currentDate = new Date(
    `${current.time.slice(0, 10)}T12:00:00`
  );

  document.getElementById("currentDate").textContent =
    currentDate.toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });


  // TEMPERATURE

  document.getElementById("temperature").textContent =
    `${Math.round(current.temperature_2m)}°C`;


  // WEATHER DESCRIPTION

  document.getElementById("weatherDescription").textContent =
    getWeatherDescription(condition);


  // FEELS LIKE

  document.getElementById("feelsLike").textContent =
    `Feels like ${Math.round(current.apparent_temperature)}°C`;


  // HUMIDITY

  document.getElementById("humidity").textContent =
    `${current.relative_humidity_2m}%`;


  // WIND SPEED

  document.getElementById("windSpeed").textContent =
    `${current.wind_speed_10m} m/s`;


  // PRESSURE

  document.getElementById("pressure").textContent =
    `${Math.round(current.surface_pressure)} hPa`;


  // VISIBILITY

  document.getElementById("visibility").textContent =
    `${(current.visibility / 1000).toFixed(1)} km`;


  // WEATHER ICON

  const icon = getWeatherIcon(condition, isDay);

  document.getElementById("weatherIcon").innerHTML =
    `<i class="fa-solid ${icon}"></i>`;


  // DYNAMIC BACKGROUND

  changeBackground(condition, isDay);

}


// DISPLAY 5-DAY FORECAST

function displayForecast(data) {

  const daily = data.daily;

  const today = daily.time[0];


  // GET NEXT FIVE DAYS

  const forecastDays = daily.time
    .map((date, index) => ({
      date: date,
      code: daily.weather_code[index],
      maxTemp: daily.temperature_2m_max[index],
      minTemp: daily.temperature_2m_min[index]
    }))
    .filter(day => day.date !== today)
    .slice(0, 5);


  // BUILD FORECAST CARDS

  const forecastHTML = forecastDays.map(day => {

    const icon = getWeatherIcon(day.code, 1);

    const dayName = new Date(
      `${day.date}T12:00:00`
    ).toLocaleDateString("en-US", {
      weekday: "short"
    });

    return `

      <div class="forecast-card">

        <p class="forecast-day">${dayName}</p>

        <div class="forecast-icon">
          <i class="fa-solid ${icon}"></i>
        </div>

        <p class="forecast-description">
          ${getWeatherDescription(day.code)}
        </p>

        <p class="forecast-temp">
          ${Math.round(day.maxTemp)}°
          <span>${Math.round(day.minTemp)}°</span>
        </p>

      </div>

    `;

  }).join("");


  forecastList.innerHTML = forecastHTML;


  if (forecastDays.length === 0) {

    forecastList.innerHTML =
      "<p>Forecast data is currently unavailable.</p>";

  }

}


// SEARCH FORM

searchForm.addEventListener("submit", function(event) {

  event.preventDefault();

  const city = cityInput.value.trim();

  if (city === "") {

    showError("Please enter a city name.");

    return;

  }

  getWeather(city);

});


// FOOTER YEAR

document.getElementById("year").textContent =
  new Date().getFullYear();


// LOAD DEFAULT CITY

getWeather("Karachi");
