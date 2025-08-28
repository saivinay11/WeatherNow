// Weather API configuration
const API_KEY = '31686811361f75b0cd2cc2c3d3bcbe82'; // Replace with your actual API key
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';
const GEO_URL = 'https://api.openweathermap.org/geo/1.0/direct';

// DOM elements
const locationInput = document.getElementById('locationInput');
const searchBtn = document.getElementById('searchBtn');
const locationBtn = document.getElementById('locationBtn');
const weatherCard = document.getElementById('weatherCard');
const errorMessage = document.getElementById('errorMessage');
const loading = document.getElementById('loading');

// Weather data elements
const locationName = document.getElementById('locationName');
const dateTime = document.getElementById('dateTime');
const temperature = document.getElementById('temperature');
const weatherIcon = document.getElementById('weatherIcon');
const weatherDescription = document.getElementById('weatherDescription');
const feelsLike = document.getElementById('feelsLike');
const visibility = document.getElementById('visibility');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const pressure = document.getElementById('pressure');
const uvIndex = document.getElementById('uvIndex');
const cloudCover = document.getElementById('cloudCover');

// Weather theme mappings
const weatherThemes = {
    'clear sky': 'sunny',
    'few clouds': 'sunny',
    'scattered clouds': 'cloudy',
    'broken clouds': 'cloudy',
    'overcast clouds': 'cloudy',
    'shower rain': 'rainy',
    'rain': 'rainy',
    'thunderstorm': 'stormy',
    'snow': 'snowy',
    'mist': 'misty',
    'fog': 'misty',
    'haze': 'misty',
    'dust': 'misty',
    'sand': 'misty',
    'smoke': 'misty'
};

// Weather icon mappings
const weatherIcons = {
    '01d': 'fas fa-sun',
    '01n': 'fas fa-moon',
    '02d': 'fas fa-cloud-sun',
    '02n': 'fas fa-cloud-moon',
    '03d': 'fas fa-cloud',
    '03n': 'fas fa-cloud',
    '04d': 'fas fa-clouds',
    '04n': 'fas fa-clouds',
    '09d': 'fas fa-cloud-showers-heavy',
    '09n': 'fas fa-cloud-showers-heavy',
    '10d': 'fas fa-cloud-rain',
    '10n': 'fas fa-cloud-rain',
    '11d': 'fas fa-bolt',
    '11n': 'fas fa-bolt',
    '13d': 'fas fa-snowflake',
    '13n': 'fas fa-snowflake',
    '50d': 'fas fa-smog',
    '50n': 'fas fa-smog'
};

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    updateDateTime();
    setInterval(updateDateTime, 60000); // Update every minute
    
    // Event listeners
    searchBtn.addEventListener('click', handleSearch);
    locationBtn.addEventListener('click', getCurrentLocation);
    locationInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
    
    // Check if API key is set
    if (API_KEY === 'YOUR_OPENWEATHERMAP_API_KEY') {
        showError('Please set your OpenWeatherMap API key in script.js');
    }
});

// Update date and time
function updateDateTime() {
    const now = new Date();
    const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    dateTime.textContent = now.toLocaleDateString('en-US', options);
}

// Handle search button click
async function handleSearch() {
    const location = locationInput.value.trim();
    if (!location) {
        showError('Please enter a city name');
        return;
    }
    
    try {
        const coordinates = await getCoordinates(location);
        await getWeatherData(coordinates.lat, coordinates.lon, location);
    } catch (error) {
        showError(error.message);
    }
}

// Get current location
function getCurrentLocation() {
    if (!navigator.geolocation) {
        showError('Geolocation is not supported by this browser');
        return;
    }
    
    showLoading();
    
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            try {
                const { latitude, longitude } = position.coords;
                await getWeatherData(latitude, longitude);
            } catch (error) {
                showError(error.message);
            }
        },
        (error) => {
            let errorMessage = 'Unable to get your location';
            switch (error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage = 'Location access denied by user';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage = 'Location information is unavailable';
                    break;
                case error.TIMEOUT:
                    errorMessage = 'Location request timed out';
                    break;
            }
            showError(errorMessage);
        }
    );
}

// Get coordinates from city name
async function getCoordinates(cityName) {
    const response = await fetch(`${GEO_URL}?q=${encodeURIComponent(cityName)}&limit=1&appid=${API_KEY}`);
    
    if (!response.ok) {
        throw new Error('Failed to get location coordinates');
    }
    
    const data = await response.json();
    
    if (data.length === 0) {
        throw new Error('City not found. Please check the spelling and try again.');
    }
    
    return {
        lat: data[0].lat,
        lon: data[0].lon,
        name: data[0].name,
        country: data[0].country
    };
}

// Get weather data
async function getWeatherData(lat, lon, searchedLocation = null) {
    showLoading();
    
    try {
        const response = await fetch(`${BASE_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch weather data');
        }
        
        const data = await response.json();
        displayWeatherData(data, searchedLocation);
        applyWeatherTheme(data.weather[0].description.toLowerCase());
        
    } catch (error) {
        showError(error.message);
    }
}

// Display weather data
function displayWeatherData(data, searchedLocation = null) {
    // Location name
    const displayName = searchedLocation || `${data.name}, ${data.sys.country}`;
    locationName.textContent = displayName;
    
    // Temperature
    temperature.textContent = `${Math.round(data.main.temp)}°`;
    feelsLike.textContent = `Feels like ${Math.round(data.main.feels_like)}°`;
    
    // Weather description and icon
    weatherDescription.textContent = data.weather[0].description;
    const iconClass = weatherIcons[data.weather[0].icon] || 'fas fa-question';
    weatherIcon.innerHTML = `<i class="${iconClass}"></i>`;
    
    // Weather details
    visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;
    humidity.textContent = `${data.main.humidity}%`;
    windSpeed.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
    pressure.textContent = `${data.main.pressure} hPa`;
    cloudCover.textContent = `${data.clouds.all}%`;
    
    // UV Index (mock data since it's not in basic API)
    const uvValue = Math.floor(Math.random() * 11) + 1;
    uvIndex.textContent = uvValue;
    
    hideLoading();
    hideError();
    weatherCard.style.display = 'block';
}

// Apply weather theme
function applyWeatherTheme(description) {
    // Remove existing theme classes
    document.body.className = '';
    
    // Find matching theme
    let theme = 'cloudy'; // default
    for (const [weather, themeClass] of Object.entries(weatherThemes)) {
        if (description.includes(weather)) {
            theme = themeClass;
            break;
        }
    }
    
    // Apply theme
    document.body.classList.add(`theme-${theme}`);
    
    // Add weather effects
    createWeatherEffects(theme);
}

// Create weather effects
function createWeatherEffects(theme) {
    const effectsContainer = document.getElementById('weatherEffects');
    effectsContainer.innerHTML = '';
    
    switch (theme) {
        case 'rainy':
            createRainEffect(effectsContainer);
            break;
        case 'snowy':
            createSnowEffect(effectsContainer);
            break;
        case 'sunny':
            createSunEffect(effectsContainer);
            break;
        case 'stormy':
            createStormEffect(effectsContainer);
            break;
    }
}

// Create rain effect
function createRainEffect(container) {
    for (let i = 0; i < 100; i++) {
        const drop = document.createElement('div');
        drop.style.cssText = `
            position: absolute;
            width: 2px;
            height: 20px;
            background: linear-gradient(transparent, rgba(255,255,255,0.6), transparent);
            left: ${Math.random() * 100}%;
            animation: rainFall ${Math.random() * 0.5 + 0.5}s linear infinite;
            animation-delay: ${Math.random() * 2}s;
        `;
        container.appendChild(drop);
    }
    
    // Add rain animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes rainFall {
            to {
                transform: translateY(100vh);
            }
        }
    `;
    document.head.appendChild(style);
}

// Create snow effect
function createSnowEffect(container) {
    for (let i = 0; i < 50; i++) {
        const flake = document.createElement('div');
        flake.innerHTML = '❄';
        flake.style.cssText = `
            position: absolute;
            color: rgba(255,255,255,0.8);
            font-size: ${Math.random() * 10 + 10}px;
            left: ${Math.random() * 100}%;
            animation: snowFall ${Math.random() * 3 + 2}s linear infinite;
            animation-delay: ${Math.random() * 2}s;
        `;
        container.appendChild(flake);
    }
    
    // Add snow animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes snowFall {
            to {
                transform: translateY(100vh) rotate(360deg);
            }
        }
    `;
    document.head.appendChild(style);
}

// Create sun effect
function createSunEffect(container) {
    for (let i = 0; i < 20; i++) {
        const ray = document.createElement('div');
        ray.style.cssText = `
            position: absolute;
            width: 2px;
            height: 100px;
            background: linear-gradient(transparent, rgba(255,215,0,0.3), transparent);
            top: 10%;
            right: 15%;
            transform-origin: bottom;
            transform: rotate(${i * 18}deg);
            animation: sunRays 3s ease-in-out infinite alternate;
        `;
        container.appendChild(ray);
    }
    
    // Add sun rays animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes sunRays {
            0% { opacity: 0.3; }
            100% { opacity: 0.7; }
        }
    `;
    document.head.appendChild(style);
}

// Create storm effect
function createStormEffect(container) {
    setInterval(() => {
        if (Math.random() < 0.1) { // 10% chance every interval
            container.style.background = 'rgba(255,255,255,0.9)';
            setTimeout(() => {
                container.style.background = 'transparent';
            }, 100);
        }
    }, 200);
}

// Show loading state
function showLoading() {
    loading.style.display = 'block';
    weatherCard.style.display = 'none';
    errorMessage.style.display = 'none';
}

// Hide loading state
function hideLoading() {
    loading.style.display = 'none';
}

// Show error message
function showError(message) {
    document.getElementById('errorText').textContent = message;
    errorMessage.style.display = 'block';
    weatherCard.style.display = 'none';
    hideLoading();
}

// Hide error message
function hideError() {
    errorMessage.style.display = 'none';
}

// Utility function to convert temperature
function convertTemperature(temp, unit) {
    if (unit === 'fahrenheit') {
        return Math.round((temp * 9/5) + 32);
    }
    return Math.round(temp);
}
