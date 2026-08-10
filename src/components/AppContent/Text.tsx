import { ContentContainer } from "../ContentContainer/ContentContainer";
import styles from "../AppContent/AppContent.module.css"
import { Text } from "../Text/Text";
import { TextInput } from "../TextInput/TextInput";
import { Button } from "../Button/Button";
import React, { useEffect, useRef, useState } from "react";
import { CurrentCard} from '../CurrentCard/CurrentCard'
import { DailyCard } from "../DailyCard/DailyCard"
import { HourlyCard } from "../HourlyCard/HourlyCard"

import type {
  CurrentWeather,
  HourlyWeather,
  DailyWeather,
} from '../../type'

export const AppContent = () => {
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [searchCity, setSearchCity] = useState("");
  const [locationName, setLocationName] = useState("Your location");
  const [alertPermission, setAlertPermission] = useState("default");
  const lastAlertKey = useRef<string | null>(null);
  const lastNotificationKey = useRef<string | null>(null);

  const [currentWeather, setCurrentWeather] = useState<CurrentWeather | null>(null);
  const [hourlyWeather, setHourlyWeather] = useState<HourlyWeather[]>([]);
  const [dailyWeather, setDailyWeather] = useState<DailyWeather[]>([]);
  const [offlineMessage, setOfflineMessage] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [unit, setUnit] = useState<"celsius" | "fahrenheit">("celsius");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setAlertPermission(Notification.permission);
    }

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

        maybeShowWeatherAlert(data.current, locationName);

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
        showAppNotification(
          "Weather updated",
          `Latest weather for ${locationName} is ready.`,
          `weather-${locationName}`
        );
      } catch (error) {
        console.error(error);
        setOfflineMessage("You are offline. Showing the last saved weather data.");
        showAppNotification(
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
      showAppNotification(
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
        showAppNotification(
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

  const showAppNotification = (title: string, body: string, key?: string) => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return;
    }

    if (alertPermission !== "granted") {
      return;
    }

    const notificationKey = key ?? `${title}-${body}`;
    if (lastNotificationKey.current === notificationKey) {
      return;
    }

    lastNotificationKey.current = notificationKey;
    new Notification(title, { body });
  };

  const requestAlertPermission = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      alert("This browser does not support notifications.");
      return;
    }

    const permission = await Notification.requestPermission();
    setAlertPermission(permission);

    if (permission === "granted") {
      showAppNotification("Alerts enabled", "Weather alerts are now on.", "alerts-enabled");
    }
  };

  const maybeShowWeatherAlert = (current: any, place: string) => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return;
    }

    if (alertPermission !== "granted") {
      return;
    }

    const code = current.weather_code;
    const temperature = current.temperature_2m;
    const windSpeed = current.wind_speed_10m;
    const humidity = current.relative_humidity_2m;

    const isSevere =
      code >= 95 ||
      code === 96 ||
      code === 99 ||
      temperature > 35 ||
      temperature < -10 ||
      windSpeed > 50 ||
      humidity > 90;

    if (!isSevere) {
      return;
    }

    const details = [
      temperature > 35 ? `heat ${temperature}°C` : null,
      temperature < -10 ? `cold ${temperature}°C` : null,
      windSpeed > 50 ? `strong winds ${windSpeed} km/h` : null,
      humidity > 90 ? `high humidity ${humidity}%` : null,
      code >= 95 ? "severe storm conditions" : null,
    ].filter(Boolean).join(" and ");

    const alertKey = `${place}-${code}-${temperature}-${windSpeed}`;
    if (lastAlertKey.current === alertKey) {
      return;
    }

    lastAlertKey.current = alertKey;
    new Notification("Severe weather alert", {
      body: `${place} is experiencing ${details}.`,
    });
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

  return (
    <ContentContainer className={styles["main-container"]} style={{ background: theme === "dark" ? "#0f172a" : "#f8fafc", color: theme === "dark" ? "#f8fafc" : "#0f172a" }}>
      <ContentContainer className={styles.header}>
        <i
          className="bi bi-cloud-moon-fill"
          style={{ fontSize: "80px", paddingLeft: "10px" }}
        ></i>

        <Text variant="h1">Weather App</Text>

        <div className={styles["left-content"]}>
          <div className={styles["menu-bar"]}>
            <TextInput
              type="text"
              placeholder="Enter your location"
              className={styles["search-input"]}
              value={searchCity}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchCity(e.target.value)
              }
            />

            <div className={styles["menu-actions"]}>
              <button className={styles["menu-toggle"]} onClick={() => setMenuOpen((prev) => !prev)}>
                ☰
              </button>
              {menuOpen && (
                <>
                  <Button label="Search" onClick={handleSearch} />
                  <Button
                    label="Use My Location"
                    className={styles["use-location-btn"]}
                    onClick={getCurrentLocation}
                  />
                  <Button
                    label={alertPermission === "granted" ? "Alerts On" : "Enable Alerts"}
                    className={styles["use-location-btn"]}
                    onClick={requestAlertPermission}
                  />
                  <Button
                    label={theme === "dark" ? "Light Theme" : "Dark Theme"}
                    className={styles["use-location-btn"]}
                    onClick={toggleTheme}
                  />
                  <Button
                    label={unit === "celsius" ? "°C" : "°F"}
                    className={styles["use-location-btn"]}
                    onClick={toggleUnit}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </ContentContainer>

      {offlineMessage && <p style={{ color: "#f59e0b", fontWeight: 600 }}>{offlineMessage}</p>}

      {currentWeather && (
        <CurrentCard
          city={currentWeather.city}
      
          temperature={currentWeather.temperature}
          humidity={currentWeather.humidity}
          windspeed={currentWeather.windspeed}
          time={currentWeather.time}
        />
      )}
     <div id={styles.hourly}>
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

      </div>
      

      <div id={styles.daily}>
      {dailyWeather.map((day) => (
        <DailyCard
          key={day.date}
          date={day.date}
          high={day.high}
          low={day.low}
          description={day.description}
        />
      ))}

      </div>
    </ContentContainer>
  );
}; 
