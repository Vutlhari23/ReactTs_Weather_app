import Rain from "../../assets/Rain.png"
import styles from  "../CurrentCard/Current.module.css"

type CurrentCardProps = {
    city: string;
    temperature: number;
    humidity: string;
    windspeed: string;
    time: string;
};

export const CurrentCard = ({
    city,
    temperature,
    humidity,
    windspeed,
    time
}: CurrentCardProps) => {
    const formattedTime = new Date(time).toLocaleString([], {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });

    return (
        <div style={{
            background: "linear-gradient(135deg, #38bdf8, #2563eb)",
            color: "white",
            borderRadius: "18px",
            padding: "1.2rem",
            marginBottom: "1rem",
            boxShadow: "0 10px 25px rgba(37, 99, 235, 0.25)"
        }}>
            <h2 style={{ margin: "0 0 0.5rem", fontSize: "1.5rem" }}>{city}</h2>
            <img src={Rain} alt="icon" style={{width:"70px", height:"80px"}}/>
            <p style={{ margin: "0.2rem 0", fontSize: "2rem", fontWeight: 700 }}>{temperature.toFixed(1)}°C</p>
            <p style={{ margin: "0.3rem 0" }}>Humidity: {humidity}</p>
            <p style={{ margin: "0.3rem 0" }}>Wind speed: {windspeed}</p>
            <p style={{ margin: "0.3rem 0", opacity: 0.9 }}>{formattedTime}</p>
        </div>
    );
};