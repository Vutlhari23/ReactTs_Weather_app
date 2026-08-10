import { ContentContainer } from "../ContentContainer/ContentContainer";
import styles from "../HourlyCard/HourlyCard.module.css"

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
     /*   <div style={{
            background: "#ffffff",
            borderRadius: "14px",
            padding: "0.9rem",
            boxShadow: "0 6px 16px rgba(15, 23, 42, 0.08)",
            border: "1px solid #e2e8f0"
        }}>*/
       <ContentContainer className={styles['hourly-card']}>
            <strong style={{ display: "block", marginBottom: "0.35rem" }}>{formattedTime}</strong>
            <p style={{ margin: "0.2rem 0", fontSize: "1.1rem", fontWeight: 700 }}>{temperature.toFixed(1)}°{units === "celsius" ? "C" : "F"}</p>
            <p style={{ margin: "0.2rem 0" }}>{humidity}</p>
            <p style={{ margin: "0.2rem 0" }}>{windspeed}</p>
       </ContentContainer>
            


        //</div>
    );
};
