// DOM Elements
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const weatherCard = document.getElementById('weatherCard');
const errorMessage = document.getElementById('errorMessage');
const initialState = document.getElementById('initialState');

// Open-Meteo APIs (No Key Required)
const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

// Event Listeners
searchBtn.addEventListener('click', () => handleSearch());
cityInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') handleSearch();
});

async function handleSearch() {
    const city = cityInput.value.trim();
    if (!city) return;

    // Reset UI
    initialState.classList.add('hidden');
    errorMessage.classList.add('hidden');
    weatherCard.classList.add('hidden');

    try {
        // 1. Get Coordinates (Latitude/Longitude) from City Name
        const geoRes = await fetch(`${GEO_URL}?name=${city}&count=1`);
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error('City not found');
        }

        const { latitude, longitude, name, country, timezone } = geoData.results[0];

        // 2. Get Weather Data using Coordinates
        const weatherRes = await fetch(
            `${WEATHER_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,uv_index&timezone=${timezone}`
        );
        const weatherData = await weatherRes.json();

        // 3. Update UI
        updateUI(weatherData.current, name, country, timezone);

    } catch (error) {
        showError();
    }
}

function updateUI(data, name, country, timezone) {
    // Map Weather Codes to Descriptions and Icons
    // Codes from: https://open-meteo.com/en/docs
    const weatherInfo = mapWeatherCode(data.weather_code);

    // Update Text Content
    document.getElementById('cityName').textContent = `${name}, ${country}`;
    document.getElementById('temperature').textContent = Math.round(data.temperature_2m);
    document.getElementById('description').textContent = weatherInfo.description;
    document.getElementById('feelsLike').textContent = `${Math.round(data.apparent_temperature)}°C`;
    document.getElementById('humidity').textContent = `${data.relative_humidity_2m}%`;
    document.getElementById('windSpeed').textContent = `${Math.round(data.wind_speed_10m)} km/h`;
    document.getElementById('uvIndex').textContent = Math.round(data.uv_index);

    // Update Icon
    document.getElementById('weatherIcon').src = `https://openweathermap.org/img/wn/${weatherInfo.icon}@2x.png`;

    // Update Date/Time
    const now = new Date();
    document.getElementById('dateTime').textContent = now.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    // Dynamic Background based on Temperature
    changeBackground(data.temperature_2m);

    // Show Card
    weatherCard.classList.remove('hidden');
}

function mapWeatherCode(code) {
    const weatherMap = {
        0: { description: 'Clear sky', icon: '01d' },
        1: { description: 'Mainly clear', icon: '02d' },
        2: { description: 'Partly cloudy', icon: '03d' },
        3: { description: 'Overcast', icon: '04d' },
        45: { description: 'Foggy', icon: '50d' },
        48: { description: 'Depositing rime fog', icon: '50d' },
        51: { description: 'Light drizzle', icon: '09d' },
        61: { description: 'Slight rain', icon: '10d' },
        63: { description: 'Moderate rain', icon: '10d' },
        65: { description: 'Heavy rain', icon: '10d' },
        71: { description: 'Slight snow', icon: '13d' },
        95: { description: 'Thunderstorm', icon: '11d' },
    };
    // Return mapped value or default
    return weatherMap[code] || { description: 'Unknown', icon: '50d' };
}

function changeBackground(temp) {
    const body = document.body;
    
    if (temp < 10) {
        // Cold - Blue/Icy
        body.style.background = 'linear-gradient(135deg, #6DD5FA 0%, #2980B9 100%)';
    } else if (temp >= 10 && temp < 25) {
        // Mild - Nice Blue
        body.style.background = 'linear-gradient(135deg, #00c6ff 0%, #0072ff 100%)';
    } else if (temp >= 25 && temp < 35) {
        // Warm - Orange/Yellow
        body.style.background = 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';
    } else {
        // Hot - Red
        body.style.background = 'linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%)';
    }
}

function showError() {
    errorMessage.classList.remove('hidden');
    weatherCard.classList.add('hidden');
    initialState.classList.add('hidden');
}