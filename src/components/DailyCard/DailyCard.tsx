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
        <div style={{
            background: "#f8fafc",
            borderRadius: "14px",
            padding: "0.9rem",
            boxShadow: "0 6px 16px rgba(15, 23, 42, 0.08)",
            border: "1px solid #e2e8f0"
        }}>
            <strong style={{ display: "block", marginBottom: "0.35rem" }}>{formattedDate}</strong>
            <p style={{ margin: "0.2rem 0" }}>{description}</p>
            <p style={{ margin: "0.2rem 0", fontWeight: 600 }}>High: {high.toFixed(1)}°C</p>
            <p style={{ margin: "0.2rem 0", fontWeight: 600 }}>Low: {low.toFixed(1)}°C</p>
        </div>
    );
};
