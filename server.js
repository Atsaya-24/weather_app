const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = 5000;

app.use(cors());

function getWeatherIcon(weatherCode) {
    if (weatherCode === 0) return '01d';
    if (weatherCode <= 1) return '02d';
    if (weatherCode <= 3) return '04d';
    if ([45, 48].includes(weatherCode)) return '50d';
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(weatherCode)) return '09d';
    if ([71, 73, 75, 77].includes(weatherCode)) return '13d';
    if ([95, 96, 99].includes(weatherCode)) return '11d';
    return '01d';
}

app.get('/weather', async (req, res) => {
    const city = req.query.city;

    if (!city) {
        return res.status(400).json({ message: 'City name is required' });
    }

    try {
        const geoResponse = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
            params: {
                name: city,
                count: 1,
                language: 'en',
                format: 'json'
            }
        });

        const location = geoResponse.data.results?.[0];

        if (!location) {
            return res.status(404).json({ message: 'City not found' });
        }

        const weatherResponse = await axios.get('https://api.open-meteo.com/v1/forecast', {
            params: {
                latitude: location.latitude,
                longitude: location.longitude,
                current_weather: true,
                hourly: 'relativehumidity_2m',
                timezone: 'auto'
            }
        });

        const current = weatherResponse.data.current_weather;
        const hourly = weatherResponse.data.hourly || {};
        const humidityIndex = hourly.time?.indexOf(current.time) ?? -1;
        const humidity = humidityIndex >= 0 ? hourly.relativehumidity_2m[humidityIndex] : null;

        const weatherData = {
            temperature: current.temperature,
            cityName: location.name,
            humidity: humidity ?? 'N/A',
            wind: current.windspeed,
            weatherIcon: `https://openweathermap.org/img/wn/${getWeatherIcon(current.weathercode)}@2x.png`
        };

        res.json(weatherData);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'An error occurred while fetching weather data' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});