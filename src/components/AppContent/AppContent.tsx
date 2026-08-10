import { ContentContainer } from "../ContentContainer/ContentContainer";
import styles from "../AppContent/AppContent.module.css"
import { useEffect, useRef, useState } from "react";
import { CurrentCard} from '../CurrentCard/CurrentCard'
import { DailyCard } from "../DailyCard/DailyCard"
import { HourlyCard } from "../HourlyCard/HourlyCard"
import { MenuBar } from "../MenuBar/MenuBar";
import type { NotificationApi } from "../Notification/Notification";

import type {
  CurrentWeather,
  HourlyWeather,
  DailyWeather,
} from '../../type'
import Searchbar from "../Searchbar/Searchbar";

export const AppContent = () => {
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [searchCity, setSearchCity] = useState("");
  const [locationName, setLocationName] = useState("Your location");
  const notificationApiRef = useRef<NotificationApi | null>(null);

  const [currentWeather, setCurrentWeather] = useState<CurrentWeather | null>(null);
  const [hourlyWeather, setHourlyWeather] = useState<HourlyWeather[]>([]);
  const [dailyWeather, setDailyWeather] = useState<DailyWeather[]>([]);
  const [offlineMessage, setOfflineMessage] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [unit, setUnit] = useState<"celsius" | "fahrenheit">("celsius");

  useEffect(() => {
    try {
      const cachedTheme = localStorage.getItem("weather-theme");
      if (cachedTheme === "dark" || cachedTheme === "light") {
        setTheme(cachedTheme);
      }

      const cachedUnit = localStorage.getItem("weather-unit");
      if (cachedUnit === "celsius" || cachedUnit === "fahrenheit") {
        setUnit(cachedUnit);
      }

      const cached = localStorage.getItem("weather-cache");
      if (cached) {
        const parsed = JSON.parse(cached);
        setCurrentWeather(parsed.currentWeather);
        setHourlyWeather(parsed.hourlyWeather || []);
        setDailyWeather(parsed.dailyWeather || []);
        setLocationName(parsed.locationName || "Your location");
        setOfflineMessage("Showing cached weather data while offline.");
      }
    } catch (error) {
      console.error("Failed to load cached weather data", error);
    }
  }, []);

  useEffect(() => {
    if (latitude === null || longitude === null) return;

    async function getWeather() {
      try {
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
        );


        const data = await response.json();

        console.log(data);

        // Current Weather
        const convertedTemp = unit === "fahrenheit" ? data.current.temperature_2m * 1.8 + 32 : data.current.temperature_2m;

        setCurrentWeather({
          city: locationName,
          temperature: convertedTemp,
          humidity: `${data.current.relative_humidity_2m}%`,
          windspeed: `${data.current.wind_speed_10m} km/h`,
          description: "Current conditions",
          time: data.current.time,
        });

        notificationApiRef.current?.maybeShowWeatherAlert(data.current, locationName);

        // Hourly Weather

        const today = data.current.time.split("T")[0];      
        const hourly = data.hourly.time
        .map((time: string, index: number): HourlyWeather => ({
            city: locationName,

            temperature: unit === "fahrenheit" ? data.hourly.temperature_2m[index] * 1.8 + 32 : data.hourly.temperature_2m[index],
            humidity: `${data.hourly.relative_humidity_2m[index]}%`,
            windspeed: `${data.hourly.wind_speed_10m[index]} km/h`,
            time,
       }))
       .filter((hour: HourlyWeather) => hour.time.startsWith(today));

        setHourlyWeather(hourly);

        // Daily 
        
        const daily = data.daily.time.map((date: string, index: number) => ({
            date,
            high: unit === "fahrenheit" ? data.daily.temperature_2m_max[index] * 1.8 + 32 : data.daily.temperature_2m_max[index],
            low: unit === "fahrenheit" ? data.daily.temperature_2m_min[index] * 1.8 + 32 : data.daily.temperature_2m_min[index],
            description: "Forecast available",
        }));

        setDailyWeather(daily);

        if (typeof window !== "undefined") {
          localStorage.setItem(
            "weather-cache",
            JSON.stringify({
              currentWeather: {
                city: locationName,
                temperature: unit === "fahrenheit" ? data.current.temperature_2m * 1.8 + 32 : data.current.temperature_2m,
                humidity: `${data.current.relative_humidity_2m}%`,
                windspeed: `${data.current.wind_speed_10m} km/h`,
                description: "Current conditions",
                time: data.current.time,
              },
              hourlyWeather: hourly,
              dailyWeather: daily,
              locationName,
            })
          );
        }

        setOfflineMessage("");
        notificationApiRef.current?.showAppNotification(
          "Weather updated",
          `Latest weather for ${locationName} is ready.`,
          `weather-${locationName}`
        );
      } catch (error) {
        console.error(error);
        setOfflineMessage("You are offline. Showing the last saved weather data.");
        notificationApiRef.current?.showAppNotification(
          "Offline mode",
          "Showing the last saved weather data.",
          `offline-${locationName}`
        );
      }
    }

        getWeather();
      }, [latitude, longitude, locationName]);

  const getCityCoordinates = async (cityName: string = searchCity) => {
    const trimmedCity = cityName.trim();
    if (!trimmedCity) return;

    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmedCity)}&count=1`
      );

      if (!response.ok) {
        throw new Error("Location lookup failed");
      }

      const data = await response.json();

      if (!data.results || data.results.length === 0) {
        alert("City not found");
        return;
      }

      const { latitude: lat, longitude: lon, name, country } = data.results[0];

      setLatitude(lat);
      setLongitude(lon);
      setLocationName(`${name}${country ? `, ${country}` : ""}`);
      setSearchCity(name);
      notificationApiRef.current?.showAppNotification(
        "Location ready",
        `Weather updates are being loaded for ${name}${country ? `, ${country}` : ""}.`,
        `location-${name}`
      );
    } catch (error) {
      console.error(error);
      alert("Unable to find that location.");
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by this browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);
        setLocationName("Your current location");
        setSearchCity("");
        notificationApiRef.current?.showAppNotification(
          "Current location ready",
          "Weather data is being refreshed for your current location.",
          "current-location"
        );
      },
      () => {
        alert("Location access was denied. Please allow location permission.");
      }
    );
  };

  const handleSearch = () => {
    getCityCoordinates(searchCity);
  };

const handleNotificationReady = (api: NotificationApi) => {
    notificationApiRef.current = api;
  };

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("weather-theme", nextTheme);
  };

  const toggleUnit = () => {
    const nextUnit = unit === "celsius" ? "fahrenheit" : "celsius";
    setUnit(nextUnit);
    localStorage.setItem("weather-unit", nextUnit);
  };












/***************************************************************************************************************
 * 
 * JSX
 * 
 *****************************************************************************************************************/












  return (
    <ContentContainer className={styles["main-container"]}  >


      <ContentContainer className={styles.header}>
          <MenuBar

            onUseMyLocation={getCurrentLocation}
            onThemeToggle={toggleTheme}
            onUnitToggle={toggleUnit}
            onNotificationReady={handleNotificationReady}
            themeLabel={theme === "dark" ? "Light Theme" : "Dark Theme"}
            unitLabel={unit === "celsius" ? "°C" : "°F"}
            isDarkTheme={theme === "dark"}
          />
          <Searchbar
           searchCity={searchCity}
           onSearchCity={setSearchCity}
           onSearch={handleSearch}

          
          />
      </ContentContainer>




      {offlineMessage && <p style={{ color: "#1bae65", fontWeight: 600 }}>{offlineMessage}</p>}

      {currentWeather && (
        <CurrentCard
          city={currentWeather.city}
      
          temperature={currentWeather.temperature}
          humidity={currentWeather.humidity}
          windspeed={currentWeather.windspeed}
          time={currentWeather.time}
        />
      )}
     
     <ContentContainer className={styles.hourly}>

       {hourlyWeather.map((hour) => (
        <HourlyCard
          units="celsius"
          humidity={hour.humidity}
          windspeed={hour.windspeed}
          key={hour.time}
          time={hour.time}
          temperature={hour.temperature}
        />
      ))}
     </ContentContainer>
      
     

      
      

   <ContentContainer className={styles.daily}>
    {dailyWeather.map((day) => (
        <DailyCard
          key={day.date}
          date={day.date}
          high={day.high}
          low={day.low}
          description={day.description}
        />
      ))}
   </ContentContainer>
      

      
    </ContentContainer>
  );
}; 
