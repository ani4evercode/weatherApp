const favoriteList = document.getElementById('favorites-list')
const historyList = document.getElementById('history-list')
const currentDate = document.getElementById('current-date')
const currentTime = document.getElementById('current-time')
const searchForm = document.getElementById('search-form')
const searchInput = document.getElementById('search-input')
const searchBtn = document.getElementById('search-btn')
const locationBtn = document.getElementById('location-btn')
const unitToggle = document.getElementById('unit-toggle')
const errorMessage = document.getElementById('error-message')
const loadingState = document.getElementById('loading-state')
const weatherDashboard = document.getElementById('weather-dashboard')
const cityName = document.getElementById('city-name')
const mainTemp = document.getElementById('main-temp')
const feelsLike = document.getElementById('feels-like')
const humidity = document.getElementById('humidity')
const windSpeed = document.getElementById('wind-speed')
const visibility = document.getElementById('visibility')
const sunrise = document.getElementById('sunrise-time')
const sunset = document.getElementById('sunset-time')
const aqiValue = document.getElementById('aqi-value')
const aqiStatus = document.getElementById('aqi-status')
const input = document.getElementById('search-input')
const weatherBadge = document.querySelector('.weather-badge')
const forecastContainer = document.getElementById('forecast-container')
const toggleFav = document.getElementById('toggle-favorite-btn')

const apiKey = "a1462f47fb1b76e218d06e95f1c28590 ";

let currentUnit = 'metric'
let lastCity = ''
let rectSearches = []
let favoriteCities = JSON.parse(localStorage.getItem('favites')) || []

setInterval(() => {
    const time = new Date()
    currentTime.textContent = time.toLocaleTimeString()

}, 1000);

function displayData(data) {
    const today = new Date()

    const tempUnit = currentUnit === "metric" ? "°C" : "°F";


    mainTemp.textContent = `${Math.round(data.main.temp)} ${tempUnit}`
    feelsLike.innerHTML = `${Math.round(data.main.feels_like)}${tempUnit}`
    cityName.textContent = `${data.name} `
    humidity.textContent = `${Math.round(data.main.humidity)}%`
    windSpeed.textContent = `${Math.round(data.wind.speed)}km/h`
    visibility.textContent = `${Math.round(data.visibility)}km`
    weatherBadge.textContent = data.weather[0].description


    currentDate.textContent = today.toLocaleDateString('en-US', {
        month: "long",
        weekday: 'long',
        year: 'numeric'
    })
    sunrise.textContent = new Date(data.sys.sunrise * 1000).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
    sunset.textContent = new Date(data.sys.sunset * 1000).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });



}
function isInvalid(msg) {
    errorMessage.textContent = msg
    errorMessage.classList.add('show')
}
function isValid() {
    errorMessage.textContent = ''
    errorMessage.classList.remove('show')
}

async function getWeather() {

    const city = input.value
    lastCity = city

    if (city === '') {
        isInvalid('Enter city')
        return
    } else {
        isValid()
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=${currentUnit}&appid=${apiKey}`;
    loadingState.classList.add('show')

    try {
        const response = await fetch(url)

        if (!response.ok) {
            throw new Error('⚠️ City not found. Please try again.')
        }

        const data = await response.json()
        console.log(data)
        displayData(data)

        localStorage.setItem('laCity', city)

        const recentSearch = {
            search: city
        }
        if (!rectSearches.some(search => search.search === city)) {
            rectSearches.unshift(recentSearch);

            displaySearches(recentSearch);

            if (rectSearches.length > 5) {
                rectSearches.pop();
            }
            renderSearches()
            saveRecentSearches()
        }
        saveRecentSearches()

    } catch (error) {
        isInvalid(error.message)
    }
    finally {
        loadingState.classList.remove('show')
    }
    isValid()

    input.value = ''

}

function getCurrentLocation() {
    if (!navigator) {
        alert('could not get geolocation')
        return
    }
    navigator.geolocation.getCurrentPosition(success, error)
}



async function success(position) {
    const lat = position.coords.latitude
    const lon = position.coords.longitude

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
    loadingState.classList.add('show')

    try {
        const response = await fetch(url)

        if (!response.ok) {
            throw new Error('location not found')
        }

        const data = await response.json()
        console.log(data)
        displayData(data)

    } catch (error) {
        isInvalid(error.message)

    }
    finally {
        loadingState.classList.remove('show')
    }
    isValid()
}

function error() {
    isInvalid('location permission denied')
}

function displayUnits() {

    if (currentUnit === 'metric') {
        currentUnit = 'imperial'
        unitToggle.textContent = '°F'
    }
    else {
        currentUnit = 'metric'
        unitToggle.textContent = '°C'
    }

    if (lastCity) {
        input.value = lastCity
        getWeather()
    }
}
function displaySearches(recentSearch) {
    const recentItem = document.createElement('li')
    recentItem.classList.add('city-item')
    recentItem.textContent = recentSearch.search
    recentItem.addEventListener("click", () => {

        input.value = recentSearch.search;

        getWeather()

    })
    historyList.appendChild(recentItem)


}
function renderSearches() {
    historyList.innerHTML = ''
    rectSearches.forEach(search => {
        displaySearches(search)
    })
}
const savedCity = localStorage.getItem('laCity')

if (savedCity) {
    input.value = savedCity
    getWeather()
}
toggleFav.addEventListener('click', function(){
       if (!lastCity) return;

    if (favoriteCities.includes(lastCity)) {
        alert("Already added.");
        return;
    }

    favoriteCities.unshift(lastCity);

    localStorage.setItem(
        "favites",
        JSON.stringify(favoriteCities)
    );

    renderFavorites()

})

function renderFavorites() {

    favoriteList.innerHTML = "";

    favoriteCities.forEach(city => {

        const li = document.createElement("li");
        const del = document.createElement('button')
        del.textContent = 'x'
        del.classList.add('remove-btn')

        li.classList.add('city-item')
        li.textContent = city

        li.addEventListener("click", () => {

            input.value = city

            getWeather()

        });
        del.addEventListener('click', function(){
            favoriteList.removeChild(li)
            const index = favoriteCities.indexOf(city)
            if(index !== -1){
                favoriteCities.splice(index, 1)
                saveRecentSearches()
            }
        })

        li.appendChild(del)
        favoriteList.appendChild(li);

    });

}

function saveRecentSearches() {
    localStorage.setItem('rectSearches', JSON.stringify(rectSearches))
}

function loadRecentSearches() {
    const savedSearches = JSON.parse(localStorage.getItem('rectSearches')) || []

    rectSearches.push(...savedSearches)
    renderSearches()
}

input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter'){
        getWeather()
    }
})

unitToggle.addEventListener('click', displayUnits)
locationBtn.addEventListener('click', getCurrentLocation)
searchBtn.addEventListener('click', getWeather)
loadRecentSearches()
renderFavorites()
