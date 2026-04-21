const API_BASE = "https://api.open-meteo.com/v1/forecast";
const AIR_API_BASE = "https://air-quality-api.open-meteo.com/v1/air-quality";

// 기본 위치 (서울)
const LAT = 37.5665;
const LON = 126.9780;

async function fetchWeather() {
    try {
        const [weatherRes, airRes] = await Promise.all([
            fetch(`${API_BASE}?latitude=${LAT}&longitude=${LON}&current_weather=true&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`),
            fetch(`${AIR_API_BASE}?latitude=${LAT}&longitude=${LON}&hourly=pm10&timezone=auto`)
        ]);

        const weatherData = await weatherRes.json();
        const airData = await airRes.json();

        updateUI(weatherData, airData);
    } catch (error) {
        console.error("데이터 로드 실패:", error);
    }
}

function getStatusInfo(code) {
    // Open-Meteo Weather Codes
    if (code <= 1) return { status: "맑음", icon: "sun", class: "bg-sunny" };
    if (code <= 3) return { status: "흐림", icon: "cloud", class: "bg-cloudy" };
    if (code <= 67) return { status: "비", icon: "cloud-showers-heavy", class: "bg-rainy" };
    return { status: "강풍/눈", icon: "wind", class: "bg-cloudy" };
}

function updateUI(w, a) {
    // 1. 현재 날씨 정보 업데이트
    const current = w.current_weather;
    const info = getStatusInfo(current.weathercode);
    
    // 배경 및 아이콘/텍스트 변경
    document.getElementById("bg-gradient").className = "app-container " + info.class;
    document.getElementById("main-icon").innerHTML = `<i class="fas fa-${info.icon}"></i>`;
    document.getElementById("current-temp").innerText = Math.round(current.temperature);
    document.getElementById("weather-status").innerText = info.status;
    document.getElementById("wind-speed").innerText = current.windspeed;

    // 2. 미세먼지 정보 업데이트 (현재 시간대 근처 데이터 사용)
    const pm10 = a.hourly.pm10[0];
    document.getElementById("dust-value").innerText = pm10;
    
    const dustStatus = document.getElementById("dust-status");
    if (pm10 < 30) {
        dustStatus.innerText = "좋음";
        dustStatus.style.color = "#4ade80";
    } else if (pm10 < 80) {
        dustStatus.innerText = "보통";
        dustStatus.style.color = "#fbbf24";
    } else {
        dustStatus.innerText = "나쁨";
        dustStatus.style.color = "#f87171";
    }

    // 3. 7일 예보 리스트 생성
    const forecastList = document.getElementById("forecast-list");
    forecastList.innerHTML = "";
    
    for(let i=0; i<7; i++) {
        const dayCode = w.daily.weather_code[i];
        const dayInfo = getStatusInfo(dayCode);
        const fullDate = w.daily.time[i]; // YYYY-MM-DD
        const dateDisplay = fullDate.split("-").slice(1).join("/"); // MM/DD
        
        const forecastItem = document.createElement("div");
        forecastItem.className = "forecast-item";
        forecastItem.innerHTML = `
            <span>${dateDisplay}</span>
            <i class="fas fa-${dayInfo.icon}"></i>
            <span>${Math.round(w.daily.temperature_2m_max[i])}° / ${Math.round(w.daily.temperature_2m_min[i])}°</span>
        `;
        forecastList.appendChild(forecastItem);
    }
}

// 초기화
document.addEventListener("DOMContentLoaded", () => {
    const today = new Date();
    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' };
    document.getElementById("current-date").innerText = today.toLocaleDateString('ko-KR', options);
    fetchWeather();
});
