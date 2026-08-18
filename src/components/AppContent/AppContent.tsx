import { ContentContainer } from "../ContentContainer/ContentContainer";
import styles from "../AppContent/AppContent.module.css";
import { useEffect, useRef, useState } from "react";
import {Text} from '../Text/Text'
import { CurrentCard } from "../CurrentCard/CurrentCard";
import { DailyCard } from "../DailyCard/DailyCard";
import { HourlyCard } from "../HourlyCard/HourlyCard";
import { Button } from "../Button/Button";
import type { NotificationApi } from "../Notification/Notification";
import type {CurrentWeather,HourlyWeather,DailyWeather,SavedLocations} from "../../type";
import Searchbar from "../Searchbar/Searchbar";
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

/*************************************************
 Weather_ icons for different weathers
 *************************************************/

export const getWeatherIcon = ( weatherCode: number, isDay: number): string => {


    if (weatherCode === 0) {  return isDay === 1 ? clearDay : clearNight;}
    if (weatherCode === 1) {return isDay === 1 ? clearDay : clearNight;}
    if (weatherCode === 2) { return isDay === 1 ? partlyCloudyDay : partlyCloudyNight;}
    if (weatherCode === 3) { return overcast;}
    if ([45, 48].includes(weatherCode)) { return fog;}
    if ([51, 53, 55, 56, 57].includes(weatherCode)) {  return drizzle;}
    if ([61, 63, 65, 66, 67].includes(weatherCode)) {return rain;}
    if ([71, 73, 75, 77, 85, 86].includes(weatherCode)) { return snow;}
    if ([80, 81, 82].includes(weatherCode)) {   return rain;}
    if ([95, 96, 99].includes(weatherCode)) { return thunderstorms;}
    console.warn("Unknown weather code:", weatherCode);
    return isDay === 1 ? clearDay : clearNight;  
  };


export const AppContent = () => {
    const [latitude, setLatitude] = useState<number | null>(null);
    const [longitude, setLongitude] = useState<number | null>(null);
    const [searchCity, setSearchCity] = useState("");
    const [locationName, setLocationName] = useState("Your location");
    const [currentWeather, setCurrentWeather] = useState<CurrentWeather | null>(null);
    const [hourlyWeather, setHourlyWeather] =useState<HourlyWeather[]>([]);
    const [dailyWeather, setDailyWeather] =useState<DailyWeather[]>([]);
    const [theme, setTheme] =useState<"light" | "dark">("light");
    const [unit, setUnit] =useState<"celsius" | "fahrenheit">("celsius");
    const [savedLocations,setSavedLocations] = useState<SavedLocations[]> ([]);
    const [isOffline, setIsOffline] = useState(!navigator.onLine)


    


    useEffect(() => {
    try {
      const cachedTheme =localStorage.getItem("weather-theme");

      if ( cachedTheme === "dark" || cachedTheme === "light" ) {
        setTheme(cachedTheme);
      }
      const cachedUnit =
        localStorage.getItem("weather-unit");

      if ( cachedUnit === "celsius" ||cachedUnit === "fahrenheit")  {
        setUnit(cachedUnit);
      }

      const cached =localStorage.getItem("weather-cache");

      if (cached) { const parsed = JSON.parse(cached);

        setCurrentWeather(parsed.currentWeather || null);

        setHourlyWeather(parsed.hourlyWeather || []);

        setDailyWeather( parsed.dailyWeather || [] );

        setLocationName(parsed.locationName || "Your location");


      }
    } catch (error) {
      console.error( "Failed to load cached weather data:", error); 
    }}, []);




    useEffect (()=>{

      const handleOnline= () => setIsOffline(false);
      const handleOffline =() => setIsOffline(true);

        
  window.addEventListener("online", handleOnline);
  window.addEventListener("offline", handleOffline);

  return () => {
    window.removeEventListener("online", handleOnline);
    window.removeEventListener("offline", handleOffline);
  };

    }
  )

  
useEffect (() => {
const cached= localStorage.getItem("cached_weather");
 if(cached){
try{
const data= JSON.parse(cached);



setCurrentWeather(data.current);
  setHourlyWeather(data.hourly);
      setDailyWeather(data.daily);

}
catch(error){
console.error("failed to get the cached data");
};

 }
    },[])


    useEffect(() => {
      if (latitude === null ||longitude === null ) {
        return;
      }

    const getWeather = async () => {
      try {
        const weatherApi =
          `https://api.open-meteo.com/v1/forecast` +
          `?latitude=${latitude}` +
          `&longitude=${longitude}` +
          `&current=precipitation,weather_code,is_day,temperature_2m,relative_humidity_2m,wind_speed_10m` +
          `&hourly=precipitation,temperature_2m,weather_code,is_day,relative_humidity_2m,wind_speed_10m` +
          `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
          `&timezone=auto`;

        const response = await fetch(weatherApi);
        const data = await response.json();

        console.log("Weather API response:", data);
        const convertedCurrentTemp =unit === "fahrenheit"? data.current.temperature_2m * 1.8 + 32: data.current.temperature_2m;

        const current: CurrentWeather = {
            city: locationName,
            temperature: convertedCurrentTemp,
            humidity:`${data.current.relative_humidity_2m}%`,
            windspeed:`${data.current.wind_speed_10m} km/h`,
            description: "Current conditions",
            time: data.current.time,
            weatherCode: data.current.weather_code,
            isDay:data.current.is_day,
          };

         setCurrentWeather(current);

  

        const today = data.current.time.split("T")[0];

        const hourly: HourlyWeather[] =
          data.hourly.time.map(
              (
                time: string,
                index: number
              ): HourlyWeather => ({
                city: locationName,

                temperature: unit === "fahrenheit" ? data.hourly.temperature_2m[index] *1.8 + 32: data.hourly.temperature_2m[index],
                humidity: `${data.hourly.relative_humidity_2m[index]}%`,
                windspeed:`${data.hourly.wind_speed_10m[index]} km/h`,
                time,
                weatherCode: data.hourly.weather_code[index],
                isDay:data.hourly.is_day[index],
              })).filter((hour: HourlyWeather) => hour.time.startsWith(today) );

          setHourlyWeather(hourly);


          
        const daily: DailyWeather[] =
          data.daily.time.map(
            (date: string, index: number) => ({
              date,
              high:  data.daily.temperature_2m_max[index],
              low: data.daily.temperature_2m_min[index],
              weatherCode:data.daily.weather_code[index], 
              isDay: 1,
            }))

           setDailyWeather(daily);


        localStorage.setItem(
          "weather-cache",
          JSON.stringify({ currentWeather: current,hourlyWeather: hourly, dailyWeather: daily,locationName,  }));




      } catch (error) {
        console.error( "Failed to fetch weather:",error );

      }
     
    }
         getWeather();

       }, [latitude, longitude, locationName, unit]);
      

  const getCityCoordinates = async (cityName: string = searchCity ) => {
  
  
        const trimmedCity =cityName.trim();
            if (!trimmedCity) { 
              return;
            }

        try {
              const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmedCity)}&count=1` );
               if (!response.ok) {
                  throw new Error("Location lookup failed");
               }

              const data = await response.json();
              if ( !data.results ||data.results.length === 0 ) {
                  alert("City not found");return;  
                }

              const { latitude: lat,longitude: lon,name, country, } = data.results[0];
                  setLatitude(lat);
                  setLongitude(lon);
                  setLocationName( `${name}${country ? `, ${country}` : ""}` );
                  
                  setSearchCity(name);

              }
 catch (error) {
    
      console.error(error);

                  alert( "Unable to find the location." );
    }
  };

  /*******************************************************************************************
   Getting my current location and allowing the user to  allow the app to use their location 
  ********************************************************************************************/
    

   const getCurrentLocation = () => {
    if (!navigator.geolocation) {
        alert("Browser does not support Geolocation");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            setLatitude(position.coords.latitude);
            setLongitude(position.coords.longitude);
            setLocationName("My location");
        },
        (error) => {
            console.error("Location error:", error);
            alert("Unable to get your location.");
        }
    );
};
useEffect(() => { getCurrentLocation();}, []);
//Prevents the units from changing to Celcisu  when the page is refreshed.
useEffect(()=>{ localStorage.setItem("weather-units", unit)},[])

   
/**********************************************************************************
 * Save Locations 
 ************************************************************************************/

 useEffect (()=> {
  const saved = localStorage.getItem("saved_locations");
  try{
        if(saved){
          setSavedLocations(JSON.parse(saved))
         }
  }
  catch(error){
    console.error("Failed to load saved locations", error)
  }
 },[]);

const saveLocation = () => {
  if (latitude === null || longitude === null) {
    alert("No location selected.");
    return;
  }

  const newLocation: SavedLocations = {
    name: locationName,
    latitude: latitude,
    longitude: longitude,
  };

  const alreadySaved = savedLocations.some(
    (location) =>
      location.latitude === latitude &&
      location.longitude === longitude
  );

  if (alreadySaved) {
    alert("Location already saved.");
    return;
  }

  const updatedLocations = [
    ...savedLocations,
    newLocation,
  ];

  setSavedLocations(updatedLocations);

  localStorage.setItem(
    "saved-locations",
    JSON.stringify(updatedLocations)
  );

  alert("Location saved!");
};
  const handleSearch = () => {
    getCityCoordinates(searchCity);
  };

  return (
    <ContentContainer className={styles["main-container"]}>
          <ContentContainer className={styles.header} >
        
        <ContentContainer className={styles['a1']}>
           <Searchbar
          searchCity={searchCity}
          onSearchCity={setSearchCity}
          onSearch={handleSearch}
        />
        </ContentContainer>
         <ContentContainer className={styles['a2']}>
        <Button 
            label="Use my location"
            onClick={getCurrentLocation}>

        </Button>

          <ContentContainer className={styles['toogle-container']}>
            <label className={styles.switch}>
              <input
                type="checkbox"
                 checked={unit === "fahrenheit"}
                  onChange={()=>{ setUnit( unit=== "celsius" ? "fahrenheit" : "celsius")}}
             />
                <span className={styles.slider}></span>
              </label>
            </ContentContainer>

        <ContentContainer className={styles['toogle-container']}>
          <label className={styles.switch}>
            <input
               type="checkbox"
                checked={theme==="light"}
                onChange = {()=>{setTheme(theme==="light" ? "dark" : "light")}}
            />
            <span className={styles.slider}></span>
          </label>
        </ContentContainer>
        <Button
          label="Save Location"
          onClick={saveLocation}


        />
        </ContentContainer>

      </ContentContainer>



      {/* CURRENT WEATHER */}
      <ContentContainer className={styles['current-weather']}>
          {currentWeather && (
            <CurrentCard
              city={currentWeather.city}
              weatherCode={ currentWeather.weatherCode }
              isDay={ currentWeather.isDay}
              temperature={ currentWeather.temperature}
              units={  unit === "celsius"? "celsius" : "fahrenheit" }
              humidity={ currentWeather.humidity  }
              windspeed={  currentWeather.windspeed }
              time={  currentWeather.time}
               pic={getWeatherIcon(  currentWeather.weatherCode,  currentWeather.isDay)}
             />
         )}
      </ContentContainer>

      {/* HOURLY WEATHER */}

      <ContentContainer className={styles['card']}>
          <ContentContainer>
            <Text variant='h3'>Hourly Forecast</Text>
          </ContentContainer>   

        <ContentContainer   className={styles['hourly-weather']}>
          {hourlyWeather.map((hour) => (
             <HourlyCard
                key={hour.time}
                units={unit === "celsius"? "celsius": "fahrenheit"}
                humidity={hour.humidity }
                windspeed={hour.windspeed  }
                time={ hour.time}
                temperature={ hour.temperature}
                weather={ hour.weatherCode}
                isDay={hour.isDay}
                pic={getWeatherIcon(hour.weatherCode,hour.isDay)}
                
              />))}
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
              <ContentContainer>
                <Text variant="h3">Saved Locations</Text>

                   {
                    savedLocations.length === 0? (
                     <Text variant='h3'>No saved loctaions </Text>

                    ):(
                      savedLocations.map((location)=>(
                        <ContentContainer >
                          <Text variant='h5'>Location name</Text>
                          {location.name}

                         </ContentContainer>
                        
                         ))
                    )
                   }
                </ContentContainer>
                
                </ContentContainer>

     ) };
