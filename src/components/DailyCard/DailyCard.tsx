type DailyCardProps = {
    date: string;
    high: number;
    low: number;
    description: string;
};

export const DailyCard = ({
    date,
    high,
    low,
    description,
}: DailyCardProps) => {
    const formattedDate = new Date(date).toLocaleDateString([], {
        weekday: "short",
        month: "short",
        day: "numeric",
    });

    return (
        <div className="daily-card">
            <strong>{formattedDate}</strong>
            <p>{description}</p>
            <p>High: {high}°C</p>
            <p>Low: {low}°C</p>
        </div>
    );
};
