import clearDay from "@meteocons/svg-static/fill/clear-day.svg";
import partlyCloudyDay from "@meteocons/svg-static/fill/partly-cloudy-day.svg";
import { ContentContainer } from "../ContentContainer/ContentContainer";
import styles from "../CurrentCard/Current.module.css"

export type CurrentCardProps = {
  city: string,
  time:string,
  temperature: number;
  humidity: string;
  windspeed: string;
  weatherCode: number;
  isDay: number;
  pic:string;
  units: "celsius" | "fahrenheit";
};

export const CurrentCard = ({
    city,
    temperature,
    humidity,
    windspeed,
    time,
    units,
    pic,
}: CurrentCardProps) => {
    const formattedTime = new Date(time).toLocaleString([], {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });

    return (
  

        <ContentContainer className={styles['current-card']}>
           
            <ContentContainer>
             <h3>{city}</h3>
            <img src={pic} alt="WeatherIcon"   />
            <p style={{ fontSize: "2rem", fontWeight: 700 }}>{Math.round(temperature)}°{units === "celsius" ? "C" : "F"}</p>
            <p>{formattedTime}</p>
            </ContentContainer>
            <ContentContainer className={styles['wind-card']}>
            <p>Humidity: {humidity}</p>
            <p>Wind speed: {windspeed}</p>
            
            </ContentContainer>
        </ContentContainer>
    );
};