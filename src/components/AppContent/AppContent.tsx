import { ContentContainer } from "../ContentContainer/ContentContainer";
import styles from "../AppContent/AppContent.module.css";
import { useEffect, useRef, useState } from "react";
import {Text} from '../Text/Text'
import { CurrentCard } from "../CurrentCard/CurrentCard";
import { DailyCard } from "../DailyCard/DailyCard";
import { HourlyCard } from "../HourlyCard/HourlyCard";
import { MenuBar } from "../MenuBar/MenuBar";

import type { NotificationApi } from "../Notification/Notification";
import type {
  CurrentWeather,
  HourlyWeather,
  DailyWeather,
} from "../../type";

import Searchbar from "../Searchbar/Searchbar";

// =====================================================
// WEATHER ICONS
// =====================================================

import clearDay from "@meteocons/svg-static/fill/clear-day.svg";
import clearNight from "@meteocons/svg-static/fill/clear-night.svg";
import partlyCloudyDay from "@meteocons/svg-static/fill/partly-cloudy-day.svg";
import partlyCloudyNight from "@meteocons/svg-static/fill/partly-cloudy-night.svg";
import overcast from "@meteocons/svg-static/fill/overcast.svg";
import fog from "@meteocons/svg-static/fill/fog.svg";
import drizzle from "@meteocons/svg-static/fill/drizzle.svg";
import rain from "@meteocons/svg-static/fill/rain.svg";
import snow from "@meteocons/svg-static/fill/snow.svg";
import thunderstorms from "@meteocons/svg-static/fill/thunderstorms.svg";

// =====================================================
// WEATHER ICON FUNCTION
// =====================================================

export const getWeatherIcon = (
  weatherCode: number,
  isDay: number
): string => {

  // 0 = Clear sky
  if (weatherCode === 0) {
    return isDay === 1 ? clearDay : clearNight;
  }

  // 1 = Mainly clear
  if (weatherCode === 1) {
    return isDay === 1 ? clearDay : clearNight;
  }

  // 2 = Partly cloudy
  if (weatherCode === 2) {
    return isDay === 1
      ? partlyCloudyDay
      : partlyCloudyNight;
  }

  // 3 = Overcast
  if (weatherCode === 3) {
    return overcast;
  }

  // 45, 48 = Fog
  if ([45, 48].includes(weatherCode)) {
    return fog;
  }

  // 51, 53, 55, 56, 57 = Drizzle
  if ([51, 53, 55, 56, 57].includes(weatherCode)) {
    return drizzle;
  }

  // 61, 63, 65, 66, 67 = Rain
  if ([61, 63, 65, 66, 67].includes(weatherCode)) {
    return rain;
  }

  // 71, 73, 75, 77, 85, 86 = Snow
  if ([71, 73, 75, 77, 85, 86].includes(weatherCode)) {
    return snow;
  }

  // 80, 81, 82 = Rain showers
  if ([80, 81, 82].includes(weatherCode)) {
    return rain;
  }

  // 95, 96, 99 = Thunderstorms
  if ([95, 96, 99].includes(weatherCode)) {
    return thunderstorms;
  }

  // Unknown code
  console.warn("Unknown weather code:", weatherCode);

  return isDay === 1 ? clearDay : clearNight;
};


export const AppContent = () => {
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  const [searchCity, setSearchCity] = useState("");
  const [locationName, setLocationName] = useState("Your location");

  const notificationApiRef = useRef<NotificationApi | null>(null);

  const [currentWeather, setCurrentWeather] =
    useState<CurrentWeather | null>(null);

  const [hourlyWeather, setHourlyWeather] =
    useState<HourlyWeather[]>([]);

  const [dailyWeather, setDailyWeather] =
    useState<DailyWeather[]>([]);

  const [offlineMessage, setOfflineMessage] = useState("");

  const [theme, setTheme] =
    useState<"light" | "dark">("light");

  const [unit, setUnit] =
    useState<"celsius" | "fahrenheit">("celsius");


  useEffect(() => {
    try {
      const cachedTheme =
        localStorage.getItem("weather-theme");

      if (
        cachedTheme === "dark" ||
        cachedTheme === "light"
      ) {
        setTheme(cachedTheme);
      }

      const cachedUnit =
        localStorage.getItem("weather-unit");

      if (
        cachedUnit === "celsius" ||
        cachedUnit === "fahrenheit"
      ) {
        setUnit(cachedUnit);
      }

      const cached =
        localStorage.getItem("weather-cache");

      if (cached) {
        const parsed = JSON.parse(cached);

        setCurrentWeather(
          parsed.currentWeather || null
        );

        setHourlyWeather(
          parsed.hourlyWeather || []
        );

        setDailyWeather(
          parsed.dailyWeather || []
        );

        setLocationName(
          parsed.locationName || "Your location"
        );

     /*   setOfflineMessage(
          "Showing cached weather data while offline."
        );*/
      }
    } catch (error) {
      console.error(
        "Failed to load cached weather data:",
        error
      );
    }
  }, []);


  useEffect(() => {
    if (
      latitude === null ||
      longitude === null
    ) {
      return;
    }

    const getWeather = async () => {
      try {
        const url =
          `https://api.open-meteo.com/v1/forecast` +
          `?latitude=${latitude}` +
          `&longitude=${longitude}` +
          `&current=precipitation,weather_code,is_day,temperature_2m,relative_humidity_2m,wind_speed_10m` +
          `&hourly=precipitation,temperature_2m,weather_code,is_day,relative_humidity_2m,wind_speed_10m` +
          `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
          `&timezone=auto`;

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(
            `Weather request failed: ${response.status}`
          );
        }

        const data = await response.json();

        console.log("Weather API response:", data);

        const convertedCurrentTemp =
          unit === "fahrenheit"
            ? data.current.temperature_2m * 1.8 + 32
            : data.current.temperature_2m;

        const current: CurrentWeather = {
          city: locationName,

          temperature: convertedCurrentTemp,

          humidity:
            `${data.current.relative_humidity_2m}%`,

          windspeed:
            `${data.current.wind_speed_10m} km/h`,

          description: "Current conditions",

          time: data.current.time,

          weatherCode:
            data.current.weather_code,

          isDay:
            data.current.is_day,
        };

        console.log(
          "Current weather code:",
          current.weatherCode
        );

        console.log(
          "Current is day:",
          current.isDay
        );

        setCurrentWeather(current);

        notificationApiRef.current?.maybeShowWeatherAlert(
          data.current,
          locationName
        );

  
        const today =
          data.current.time.split("T")[0];

        const hourly: HourlyWeather[] =
          data.hourly.time
            .map(
              (
                time: string,
                index: number
              ): HourlyWeather => ({
                city: locationName,

                temperature:
                  unit === "fahrenheit"
                    ? data.hourly.temperature_2m[index] *
                        1.8 +
                      32
                    : data.hourly.temperature_2m[index],

                humidity:
                  `${data.hourly.relative_humidity_2m[index]}%`,

                windspeed:
                  `${data.hourly.wind_speed_10m[index]} km/h`,

                time,

                weatherCode:
                  data.hourly.weather_code[index],

                isDay:
                  data.hourly.is_day[index],
              })
            )
            .filter(
              (hour: HourlyWeather) =>
                hour.time.startsWith(today)
            );

        console.log(
          "Hourly weather codes:",
          hourly.map((hour) => ({
            time: hour.time,
            code: hour.weatherCode,
            isDay: hour.isDay,
          }))
        );

        setHourlyWeather(hourly);


        const daily: DailyWeather[] =
          data.daily.time.map(
            (date: string, index: number) => ({
              date,

              high:
                unit === "fahrenheit"
                  ? data.daily.temperature_2m_max[index] *
                      1.8 +
                    32
                  : data.daily.temperature_2m_max[index],

              low:
                unit === "fahrenheit"
                  ? data.daily.temperature_2m_min[index] *
                      1.8 +
                    32
                  : data.daily.temperature_2m_min[index],

              // IMPORTANT:
              // Use [index] because weather_code
              // is an array.
              weatherCode:
                data.daily.weather_code[index],

              // Daily forecast uses daytime icon
              isDay: 1,
            })
          );

        console.log(
          "Daily weather codes:",
          daily.map((day) => ({
            date: day.date,
            code: day.weatherCode,
            isDay: day.isDay,
          }))
        );

        setDailyWeather(daily);


        localStorage.setItem(
          "weather-cache",
          JSON.stringify({
            currentWeather: current,
            hourlyWeather: hourly,
            dailyWeather: daily,
            locationName,
          })
        );


        setOfflineMessage("");

        notificationApiRef.current?.showAppNotification(
          "Weather updated",
          `Latest weather for ${locationName} is ready.`,
          `weather-${locationName}`
        );
      } catch (error) {
        console.error(
          "Failed to fetch weather:",
          error
        );

        setOfflineMessage(
          "You are offline. Showing the last saved weather data."
        );

        notificationApiRef.current?.showAppNotification(
          "Offline mode",
          "Showing the last saved weather data.",
          `offline-${locationName}`
        );
      }
    };

    getWeather();

  }, [latitude, longitude, locationName, unit]);


  const getCityCoordinates = async (
    cityName: string = searchCity
  ) => {
    const trimmedCity =
      cityName.trim();

    if (!trimmedCity) {
      return;
    }

    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          trimmedCity
        )}&count=1`
      );

      if (!response.ok) {
        throw new Error(
          "Location lookup failed"
        );
      }

      const data = await response.json();

      if (
        !data.results ||
        data.results.length === 0
      ) {
        alert("City not found");
        return;
      }

      const {
        latitude: lat,
        longitude: lon,
        name,
        country,
      } = data.results[0];

      setLatitude(lat);
      setLongitude(lon);

      setLocationName(
        `${name}${country ? `, ${country}` : ""}`
      );

      setSearchCity(name);

      notificationApiRef.current?.showAppNotification(
        "Location ready",
        `Weather updates are being loaded for ${name}${
          country ? `, ${country}` : ""
        }.`,
        `location-${name}`
      );
    } catch (error) {
      console.error(error);

      alert(
        "Unable to find the location."
      );
    }
  };

 
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert(
        "Geolocation is not supported by this browser."
      );

      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(
          position.coords.latitude
        );

        setLongitude(
          position.coords.longitude
        );

        setLocationName(
          "Your current location"
        );

        setSearchCity("");

        notificationApiRef.current?.showAppNotification(
          "Current location ready",
          "Weather data is being refreshed for your current location.",
          "current-location"
        );
      },

      () => {
        alert(
          "Location access was denied. Please allow location permission."
        );
      }
    );
  };


  const handleSearch = () => {
    getCityCoordinates(searchCity);
  };

  
  const handleNotificationReady = (
    api: NotificationApi
  ) => {
    notificationApiRef.current = api;
  };


  const toggleTheme = () => {
    const nextTheme =
      theme === "light"
        ? "dark"
        : "light";

    setTheme(nextTheme);

    localStorage.setItem(
      "weather-theme",
      nextTheme
    );
  };

  const toggleUnit = () => {
    const nextUnit =
      unit === "celsius"
        ? "fahrenheit"
        : "celsius";

    setUnit(nextUnit);

    localStorage.setItem(
      "weather-unit",
      nextUnit
    );
  };

 
  return (
    <ContentContainer
      className={styles["main-container"]}
    >

      {/* HEADER */}

      <ContentContainer
        className={styles.header}
      >
        

        <Searchbar
          searchCity={searchCity}
          onSearchCity={setSearchCity}
          onSearch={handleSearch}
        />

 

      </ContentContainer>

      {/* OFFLINE MESSAGE */}

      {offlineMessage && (
        <p
          style={{
            color: "#1bae65",
            fontWeight: 600,
          }}
        >
          {offlineMessage}
        </p>
      )}

      {/* CURRENT WEATHER */}
      <ContentContainer className={styles['current-weather']}>
      {currentWeather && (
        <CurrentCard
          city={currentWeather.city}

          weatherCode={
            currentWeather.weatherCode
          }

          isDay={
            currentWeather.isDay
          }

          temperature={
            currentWeather.temperature
          }
          units={
             unit === "celsius"
                  ? "celsius"
                  : "fahrenheit"
          }

          humidity={
            currentWeather.humidity
          }

          windspeed={
            currentWeather.windspeed
          }

          time={
            currentWeather.time
          }

          pic={getWeatherIcon(
            currentWeather.weatherCode,
            currentWeather.isDay
          )}
        />
      )}
      </ContentContainer>

      {/* HOURLY WEATHER */}

      <ContentContainer className={styles['card']}>

        <ContentContainer>

           <Text variant='h3'>Hourly Forecast</Text>

        </ContentContainer>   


       
        <ContentContainer   className={styles['hourly-weather']}>
        {hourlyWeather.map(
          (hour) => (
            <HourlyCard
              key={hour.time}
              units={unit === "celsius"? "celsius": "fahrenheit"}
              humidity={hour.humidity }
              windspeed={hour.windspeed  }
              time={ hour.time}
              temperature={ hour.temperature}
              weather={ hour.weatherCode}
              isDay={hour.isDay}
              pic={getWeatherIcon(hour.weatherCode,hour.isDay)}/>
          )
        )}
        </ContentContainer>

      </ContentContainer>

      {/* DAILY WEATHER */}

       <ContentContainer  className={styles['card']}>
        <ContentContainer>
            <Text variant="h3">Daily ForeCast</Text>
        </ContentContainer >


        <ContentContainer   className={styles['daily-weather']}>
           {dailyWeather.map ((day)=> (

            <DailyCard
            key={day.date}
            date= {day.date}
            high={day.high}
            low={day.low}
            description={day.description}
            isDay={day.isDay}
            weatherCode={day.weatherCode }
            pic={getWeatherIcon(day.weatherCode,day.isDay)}
            
            />
           ))}
        </ContentContainer>
       </ContentContainer>




  </ContentContainer>
  
  );
};
