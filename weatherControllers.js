class WeatherController {
    constructor(weatherService) {
        this.weatherService = weatherService;
    }

    async getWeather(req, res) {
        const city = req.query.city;

        if (!city) {
            return res.status(400).json({ error: 'City name is required' });
        }

        try {
            const weatherData = await this.weatherService.fetchWeather(city);
            return res.status(200).json(weatherData);
        } catch (error) {
            if (error.response && error.response.status === 404) {
                return res.status(404).json({ error: 'City not found' });
            }
            return res.status(500).json({ error: 'An error occurred while fetching weather data' });
        }
    }
}

export default WeatherController;