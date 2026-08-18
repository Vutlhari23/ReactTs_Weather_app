export interface CurrentWeather {
    city: string;
    temperature: number;
    humidity: string;
    windspeed: string;
    description: string;
    time: string;
    weatherCode: number;
    isDay: number;
}

export interface HourlyWeather {
    city: string;
    temperature: number;
    windspeed: string;
    time: string;
    humidity: string;
    weatherCode: number;
    isDay: number;
}

export interface DailyWeather {
    date: string;
    high: number;
    low: number;
    description: string;
    weatherCode: number;
    isDay: number;
}

export type SavedLocations = {
    name: string;
    latitude: number,
    longitude: number,
}


