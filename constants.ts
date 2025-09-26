import { ReciterDefinition } from './types';

export const API_BASE_URL = 'https://api.alquran.cloud/v1';

export const RECITERS: ReciterDefinition[] = [
    { 
        name: "عبد الباسط عبد الصمد", 
        styles: [
            { name: "مرتل", identifier: "ar.abdulbasitmurattal" },
        ] 
    },
    { 
        name: "محمود خليل الحصري", 
        styles: [
            { name: "مرتل", identifier: "ar.husary" },
            { name: "مجود", identifier: "ar.husarymujawwad" },
        ] 
    },
    { 
        name: "محمد صديق المنشاوي", 
        styles: [
            { name: "مرتل", identifier: "ar.minshawi" },
            { name: "مجود", identifier: "ar.minshawimujawwad" },
        ] 
    },
    { 
        name: "محمد جبريل", 
        styles: [
            { name: "مرتل", identifier: "ar.muhammadjibreel" },
        ] 
    }
];

export const TAFSIR_IDENTIFIER = 'ar.muyassar';