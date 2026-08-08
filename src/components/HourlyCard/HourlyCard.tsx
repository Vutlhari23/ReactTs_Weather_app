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
        <div className="hourly-card">
            <strong>{formattedTime}</strong>
            <p>{temperature.toFixed(1)}°{units === "celsius" ? "C" : "F"}</p>
            <p>{humidity}</p>
            <p>{windspeed}</p>
        </div>
    );
};
