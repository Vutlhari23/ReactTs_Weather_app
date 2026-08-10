import { ContentContainer } from "../ContentContainer/ContentContainer";
import styles from '../DailyCard/Daily.module.css'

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
       
       <ContentContainer className={styles['daily-card']}> 
          <strong style={{ display: "block", marginBottom: "0.35rem" }}>{formattedDate}</strong>
            <p style={{ margin: "0.2rem 0" }}>{description}</p>
            <p style={{ margin: "0.2rem 0", fontWeight: 600 }}>High: {high.toFixed(1)}°C</p>
            <p style={{ margin: "0.2rem 0", fontWeight: 600 }}>Low: {low.toFixed(1)}°C</p>
       </ContentContainer>

    );
};
