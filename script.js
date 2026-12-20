const GEO_API = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API = "https://api.open-meteo.com/v1/forecast";

const form = document.getElementById("searchForm");
const input = document.getElementById("cityInput");
const message = document.getElementById("message");
const card = document.getElementById("weatherCard");
const forecastBox = document.getElementById("forecast");
const forecastList = document.getElementById("forecastList");

function weatherInfo(code) {
  if (code === 0) return ["☀️", "Clear sky"];
  if ([1,2,3].includes(code)) return ["⛅", "Partly cloudy"];
  if ([45,48].includes(code)) return ["🌫️", "Foggy"];
  if ([51,53,55,61,63,65,80,81,82].includes(code)) return ["🌧️", "Rainy"];
  if ([71,73,75].includes(code)) return ["❄️", "Snowy"];
  if ([95,96,99].includes(code)) return ["⛈️", "Thunderstorm"];
  return ["🌤️", "Weather update"];
}

async function getJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("API request failed");
  return response.json();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const city = input.value.trim();

  if (!city) {
    message.textContent = "Please enter a city name.";
    return;
  }

  message.textContent = "Loading weather...";
  card.classList.add("hidden");
  forecastBox.classList.add("hidden");

  try {
    const geoUrl = `${GEO_API}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const geoData = await getJSON(geoUrl);

    if (!geoData.results || geoData.results.length === 0) {
      message.textContent = "City not found. Check the spelling and try again.";
      return;
    }

    const place = geoData.results[0];
    const weatherUrl = `${WEATHER_API}?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;
    const data = await getJSON(weatherUrl);
    const current = data.current;
    const [icon, text] = weatherInfo(current.weather_code);

    document.getElementById("cityName").textContent = `${place.name}, ${place.country}`;
    document.getElementById("condition").textContent = `${icon} ${text}`;
    document.getElementById("temperature").textContent = `${Math.round(current.temperature_2m)}°C`;
    document.getElementById("feelsLike").textContent = `${Math.round(current.apparent_temperature)}°C`;
    document.getElementById("humidity").textContent = `${current.relative_humidity_2m}%`;
    document.getElementById("wind").textContent = `${Math.round(current.wind_speed_10m)} km/h`;

    forecastList.innerHTML = "";
    data.daily.time.forEach((date, i) => {
      const [dayIcon, dayText] = weatherInfo(data.daily.weather_code[i]);
      const dayName = new Date(date).toLocaleDateString("en-IN", { weekday: "short" });
      forecastList.innerHTML += `
        <div class="day">
          <strong>${dayName}</strong>
          <div class="icon">${dayIcon}</div>
          <div>${dayText}</div>
          <strong>${Math.round(data.daily.temperature_2m_max[i])}° / ${Math.round(data.daily.temperature_2m_min[i])}°</strong>
        </div>`;
    });

    message.textContent = "";
    card.classList.remove("hidden");
    forecastBox.classList.remove("hidden");
  } catch (error) {
    message.textContent = "Something went wrong. Check your internet and try again.";
  }
});
