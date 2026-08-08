import { ContentContainer } from '../ContentContainer/ContentContainer'
import styles from '../AppContent/AppContent.module.css'
import { Text } from '../Text/Text'
import { TextInput } from '../TextInput/TextInput'


export const AppContent = () => {
  return (
    <ContentContainer className={styles['app_content']}>
      
        <Text variant='h1'>Weather App</Text>

        <ContentContainer className={styles['current_weather_container']}>

            <ContentContainer className={styles.header}>
            <div>
            <i className="bi bi-search"></i>
            </div><div>
            <i className="bi bi-geo-alt"

            title="Use my location"></i>
            </div>
        </ContentContainer>
            <p>The current weather will display here </p>

            <ContentContainer className={styles['hourly_weather_container']}>
            <p>Hourly Weather content goes here</p>
            </ContentContainer>
            <ContentContainer className={styles['daily_weather_container']}>
                <p>Daily Weather content goes here</p>
            </ContentContainer>

        </ContentContainer>

    </ContentContainer>
  

  )
}


