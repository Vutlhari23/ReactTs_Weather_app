export interface CurrentWeather {
    city: string;
    temperature: number;
    humidity: string;
    windspeed: string;
    description: string;
    time: string;
}

export interface HourlyWeather {
    city: string;
    temperature: number;
    windspeed: string;
    time: string;
    humidity: string;
}

export interface DailyWeather {
    date: string;
    high: number;
    low: number;
    description: string;
}

