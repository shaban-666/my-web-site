export interface Surah {
    number: number;
    name: string;
    englishName: string;
    englishNameTranslation: string;
    revelationType: string;
    numberOfAyahs: number;
}

export interface Ayah {
    number: number;
    audio: string;
    text: string;
    numberInSurah: number;
    juz: number;
    manzil: number;
    page: number;
    ruku: number;
    hizbQuarter: number;
}

// Represents a specific recitation style and its API identifier
export interface RecitationStyle {
    name: string;
    identifier: string;
}

// Represents a reciter who may have one or more recitation styles
export interface ReciterDefinition {
    name: string;
    styles: RecitationStyle[];
}

export interface PrayerTimes {
    Fajr: string;
    Sunrise: string;
    Dhuhr: string;
    Asr: string;
    Maghrib: string;
    Isha: string;
}

export interface PrayerTimingsData {
    timings: PrayerTimes;
    date: {
        readable: string;
        hijri: {
            date: string;
            day: string;
            month: {
                ar: string;
            };
            year: string;
        }
    };
}
