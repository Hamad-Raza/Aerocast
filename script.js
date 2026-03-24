console.log("js is running")
const api = "979b84181802cbf7fe86ae6dc7467429";


const input = document.querySelector(".city-input")
const search = document.querySelector("#search-btn")
const toggle = document.querySelector("#toggle-btn")
// const fiveday = document.querySelector("#fiveday")

const weatherdetail = document.querySelector(".details")
const weathericon = document.querySelector(".weather-icon")
const forecast = document.querySelector(".forecast-cont")

// for history
const historylist = document.querySelector(".his-list")
const clearbtn = document.querySelector("#clear-btn")


let isCelsius = true;

async function getCityCurrent(cityname) {

    const unit = isCelsius ? "metric" : "imperial";
    const Curr_API = `https://api.openweathermap.org/data/2.5/weather?q=${cityname}&appid=${api}&units=${unit}`

    try {
        let response = await fetch(Curr_API);
        let data = await response.json()
         console.log(data);
        if (data.cod === "404" || data.cod === 404) {
            alert("City not found. Please try again!");
            return false;
        }
        let temp = data.main.temp
         console.log(temp);
        let weather = data.weather[0].description;
        console.log(weather);
        updateBackground(weather);
        let wicon = data.weather[0].icon;
        let iconURL = `https://openweathermap.org/img/wn/${wicon}@4x.png`
        let wind = data.wind.speed;
        let humidity = data.main.humidity;
        let timestamp = data.dt;
        let date = new Date(timestamp * 1000);
        let day = date.getDate();
        let month = date.getMonth() + 1;
        let year = date.getFullYear() % 100;
        let formattedDate = day + "-" + month + "-" + year;
        const unitSymbol = isCelsius ? "°C" : "°F";
        createweathercard(cityname, temp, weather, wind, iconURL, humidity, formattedDate, unitSymbol)
        return true;
    } catch (error) {
        alert("Something went wrong! Please check your connection or try again.");
        console.error(error);
        return false
    }
}

async function getCityForecast(cityname) {

    const unit = isCelsius ? "metric" : "imperial";
    const For_API = `https://api.openweathermap.org/data/2.5/forecast?q=${cityname}&appid=${api}&units=${unit}`

    try {
        let response = await fetch(For_API);
        let data = await response.json()
 

        if (!data.list || !Array.isArray(data.list)) {
            alert("No forecast data available for this city.");
            return false;
        }

        forecast.innerHTML = ""
        for (let i = 0; i < data.list.length; i += 8) {
            let data_f = data.list[i]
            let temp = data_f.main.temp
            let weather = data_f.weather[0].description;
            let wicon = data_f.weather[0].icon;
            let iconURL = `https://openweathermap.org/img/wn/${wicon}@2x.png`
            let wind = data_f.wind.speed;

            let humidity = data_f.main.humidity;
            let timestamp = data_f.dt;
            let date = new Date(timestamp * 1000);
            let day = date.getDate();
            let month = date.getMonth() + 1;
            let year = date.getFullYear() % 100;
            let formattedDate = day + "-" + month + "-" + year;
            

            const unitSymbol = isCelsius ? "°C" : "°F";
            createforecastcard(temp, wind, iconURL, humidity, formattedDate, unitSymbol,weather)

        }
        return true;

    } catch (error) {

        alert("Something went wrong! Please check your connection or try again.");
        console.error(error);
        return false
    }


}


function createweathercard(cityname, temp, weather, wind, iconURL, humidity, formattedDate, unitSymbol) {
    weatherdetail.innerHTML = `
        <h2>${cityname} (${formattedDate})</h2>
        <h4>Temperature: ${temp}${unitSymbol}</h4>
        <h4>Wind: ${wind} M/S</h4>
        <h4>Humidity: ${humidity}%</h4>
    `;
    weathericon.innerHTML = `
        <img src="${iconURL}" alt="Weather Image">
        <h4>${weather}</h4>`;
}

function createforecastcard(temp, wind, iconURL, humidity, formattedDate, unitSymbol ,weather)  {

    const card = document.createElement("div")
    card.classList.add("forecast-card");

    const bgClass = getWeatherClass(weather);
    card.classList.add(bgClass);

    card.innerHTML = `
        <h2>(${formattedDate})</h2>
        <img src="${iconURL}" alt="Weather Image">
        <h4>Temperature: ${temp}${unitSymbol}</h4>
        <h4>Wind:  ${wind} M/S</h4>
        <h4>Humidity: ${humidity}%</h4>

    `
    forecast.append(card);
}



function savetoHistory(city) {
    let history = JSON.parse(localStorage.getItem("searchhistory")) || [];
    if (!history.includes(city)) {
        history.push(city);
        localStorage.setItem("searchhistory", JSON.stringify(history))
    }
}

function displaySearchHistory() {
    const history = JSON.parse(localStorage.getItem("searchhistory")) || [];
    historylist.innerHTML = "";
    history.forEach(city => {
        const li = document.createElement("li")
        li.textContent = city
        li.classList.add("history-item");
        li.addEventListener("click", () => {
            // console.log("Clicked:", city);
            getCityCurrent(city);
            getCityForecast(city)
        })
        historylist.appendChild(li);
    })
}




function updateBackground(weather) {
    const section = document.getElementById("current-weather");
    const lowerWeather = weather.toLowerCase();

    // Reset previous background
    section.className = "current-weather";

    if (lowerWeather.includes("clear")) {
        section.classList.add("clear-bg");
    } 
    else if (lowerWeather.includes("cloud")) {
        section.classList.add("cloud-bg");
    } 
    else if (lowerWeather.includes("rain")) {
        section.classList.add("rain-bg");
    } 
    else if (lowerWeather.includes("snow")) {
        section.classList.add("snow-bg");
    } 
    else if (lowerWeather.includes("mist") || lowerWeather.includes("fog")) {
        section.classList.add("mist-bg");
    } 
    else {
        section.classList.add("default-bg");
    }
}


function getWeatherClass(weather) {
    const lower = weather.toLowerCase();

    if (lower.includes("clear")) return "clear-bg";
    else if (lower.includes("cloud")) return "cloud-bg";
    else if (lower.includes("rain")) return "rain-bg";
    else if (lower.includes("snow")) return "snow-bg";
    else if (lower.includes("mist") || lower.includes("fog")) return "mist-bg";
    else return "default-bg";
}




search.addEventListener("click", async () => {
    const cityname = input.value.trim()
    if (!cityname) {
        alert("Please enter a city name.");
        return;
    }
    const currentSuccess = await getCityCurrent(cityname);

    // Only proceed with forecast if current weather was successful
    if (currentSuccess) {
        await getCityForecast(cityname);
        savetoHistory(cityname);
        displaySearchHistory();
    }

    // getCityCurrent(cityname)
    // getCityForecast(cityname)
    // savetoHistory(cityname);
    // displaySearchHistory();
})

// fiveday.addEventListener("click", ()=> {
//     const cityname = input.value.trim()
//     if (!cityname) {
//         alert("Please enter a city name!");
//         return null;
//     }
//     getCityForecast(cityname)
//   })

clearbtn.addEventListener("click", () => {
    historylist.innerHTML = " ";
    localStorage.removeItem("searchhistory")
})

toggle.addEventListener("click", () => {
    isCelsius = !isCelsius; // flip between true/false
    toggle.textContent = isCelsius ? "Switch to °F" : "Switch to °C";
    console.log(isCelsius)

    // Re-fetch or re-display the data with new units
    const city = input.value.trim();
    if (city) {
        getCityCurrent(city); // refresh data in new unit
        getCityForecast(city);
    }

})

document.addEventListener("DOMContentLoaded", () => {
    displaySearchHistory();
});