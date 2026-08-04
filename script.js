const searchBtn = document.getElementById("searchBtn");

searchBtn.addEventListener("click", getWeather);

async function getWeather() {
    const city = document.getElementById("city").value.trim();

    if (city === "") {
        document.getElementById("error").innerText = "Please enter a city name";
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/weather?city=${encodeURIComponent(city)}`);

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || "City not found");
        }

        const data = await response.json();

        document.getElementById("temperature").innerText =
            `${Math.round(data.temperature)}°C`;

        document.getElementById("cityName").innerText =
            data.cityName;

        document.getElementById("humidity").innerText =
            `${data.humidity}%`;

        document.getElementById("wind").innerText =
            `${data.wind} km/h`;

        document.getElementById("weatherIcon").src =
            data.weatherIcon;

        document.getElementById("error").innerText = "";

    } catch (error) {
        document.getElementById("error").innerText =
            error.message || "City not found!";
    }
}