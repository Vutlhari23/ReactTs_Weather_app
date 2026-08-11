import { ContentContainer } from "../ContentContainer/ContentContainer";
import styles from "../HourlyCard/HourlyCard.module.css"
import sun from "../../assets/Sun.png"
type HourlyCardProps = {
    time: string;
    temperature: number;
    humidity: string;
    windspeed: string;
    units: "celsius" | "fahrenheit";
};

export const HourlyCard = ({
    time,
    temperature,
    humidity,
    windspeed,
    units,
}: HourlyCardProps) => {
    const formattedTime = new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    return (

       <ContentContainer className={styles['hourly-card']}>
            <strong>{formattedTime}</strong><br/>
             <img src={sun} alt="icon" style={{width:"70px", height:"80px"}}/>
            <p style={{ margin: "0.2rem 0", fontSize: "1.1rem", fontWeight: 700 }}>{temperature.toFixed(1)}°{units === "celsius" ? "C" : "F"}</p>
            <p style={{ margin: "0.2rem 0" }}>{humidity}</p>
            <p style={{ margin: "0.2rem 0" }}>{windspeed}</p>
       </ContentContainer>
            


        //</div>
    );
};
