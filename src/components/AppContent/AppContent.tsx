import { ContentContainer } from "../ContentContainer/ContentContainer";
import styles from "../AppContent/AppContent.module.css"
import { Text } from "../Text/Text";
import { TextInput } from "../TextInput/TextInput";
import { Button } from "../Button/Button";
import React, { useEffect, useState } from "react";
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

  const [currentWeather, setCurrentWeather] = useState<CurrentWeather | null>(null);
  const [hourlyWeather, setHourlyWeather] = useState<HourlyWeather[]>([]);
  const [dailyWeather, setDailyWeather] = useState<DailyWeather[]>([]);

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
        setCurrentWeather({
          city: locationName,
          temperature: data.current.temperature_2m,
          humidity: `${data.current.relative_humidity_2m}%`,
          windspeed: `${data.current.wind_speed_10m} km/h`,
          description: "Current conditions",
          time: data.current.time,
        });

        // Hourly Weather

        const today = data.current.time.split("T")[0];      
        const hourly = data.hourly.time
        .map((time: string, index: number): HourlyWeather => ({
            city: searchCity,

            temperature: data.hourly.temperature_2m[index],
            humidity: `${data.hourly.relative_humidity_2m[index]}%`,
            windspeed: `${data.hourly.wind_speed_10m[index]} km/h`,
            time,
       }))
       .filter((hour: HourlyWeather) => hour.time.startsWith(today));

        setHourlyWeather(hourly);

        // Daily 
        
        const daily = data.daily.time.map((date: string, index: number) => ({
            date,
            high: data.daily.temperature_2m_max[index],
            low: data.daily.temperature_2m_min[index],
            description: "Forecast available",
        }));

        setDailyWeather(daily);

      } catch (error) {
        console.error(error);
      }
    }

        getWeather();}, 
        
        [latitude, longitude]);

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
      },
      () => {
        alert("Location access was denied. Please allow location permission.");
      }
    );
  };

  const handleSearch = () => {
    getCityCoordinates(searchCity);
  };

  return (
    <ContentContainer className={styles["main-container"]}>
      <ContentContainer className={styles.header}>
        <i
          className="bi bi-cloud-moon-fill"
          style={{ fontSize: "80px", paddingLeft: "10px" }}
        ></i>

        <Text variant="h1">Weather App</Text>

        <div className={styles["left-content"]}>
          <TextInput
            type="text"
            placeholder="Enter your location"
            className={styles["search-input"]}
            value={searchCity}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setSearchCity(e.target.value)
            }
          />

          <Button label="Search" onClick={handleSearch} />

          <Button
            label="Use My Location"
            className={styles["use-location-btn"]}
            onClick={getCurrentLocation}
          />
        </div>
      </ContentContainer>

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
