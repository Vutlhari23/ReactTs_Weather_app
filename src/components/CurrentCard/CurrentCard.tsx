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

    return (
        <div>
            <h2>{city}</h2>

            <p>Temperature: {temperature}°C</p>

            <p>Humidity: {humidity}</p>

            <p>Wind speed: {windspeed}</p>

            <p>Time: {time}</p>
        </div>
    );
};