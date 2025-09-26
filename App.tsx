import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Surah, Ayah, ReciterDefinition, RecitationStyle } from './types';
import { getSurahList, getSurahDetail } from './services/quranService';
import { RECITERS } from './constants';
import SurahList from './components/SurahList';
import SurahDetail from './components/SurahDetail';
import Player from './components/Player';
import Header from './components/Header';
import LoadingSpinner from './components/LoadingSpinner';
import PrayerTimesModal from './components/PrayerTimesModal';

// Set a reliable default reciter and style
const DEFAULT_RECITER_DEF = RECITERS[1]; // Mahmoud Khalil Al-Husary
const DEFAULT_STYLE = DEFAULT_RECITER_DEF.styles[0]; // Murattal

const App: React.FC = () => {
    const [surahs, setSurahs] = useState<Surah[]>([]);
    const [selectedSurah, setSelectedSurah] = useState<Surah | null>(null);
    const [surahDetails, setSurahDetails] = useState<{ ayahs: Ayah[], tafsirs: Ayah[] } | null>(null);
    const [currentAyah, setCurrentAyah] = useState<Ayah | null>(null);
    
    // State for selected reciter and style
    const [selectedReciterDef, setSelectedReciterDef] = useState<ReciterDefinition>(DEFAULT_RECITER_DEF);
    const [selectedStyle, setSelectedStyle] = useState<RecitationStyle>(DEFAULT_STYLE);
    
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isPrayerModalOpen, setIsPrayerModalOpen] = useState<boolean>(false);

    // New state for player controls
    const [volume, setVolume] = useState<number>(1);
    const [isRepeating, setIsRepeating] = useState<boolean>(false);

    const audioRef = useRef<HTMLAudioElement>(null);

    useEffect(() => {
        const fetchSurahs = async () => {
            try {
                setIsLoading(true);
                const surahList = await getSurahList();
                setSurahs(surahList);
                setError(null);
            } catch (err) {
                setError('فشل في تحميل قائمة السور. يرجى المحاولة مرة أخرى.');
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchSurahs();
    }, []);

    const handleSelectSurah = useCallback(async (surah: Surah) => {
        try {
            setIsLoading(true);
            setSelectedSurah(surah);
            setSurahDetails(null); // Clear previous details
            setCurrentAyah(null);
            setIsPlaying(false);
            const details = await getSurahDetail(surah.number, selectedStyle.identifier);
            setSurahDetails(details);
            setError(null);
        } catch (err) {
            setError('فشل في تحميل تفاصيل السورة. يرجى المحاولة مرة أخرى.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [selectedStyle.identifier]);

    useEffect(() => {
        if (selectedSurah) {
            handleSelectSurah(selectedSurah);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedStyle]);

    const handlePlayAyah = (ayah: Ayah) => {
        if (currentAyah?.number === ayah.number) {
            // Simply toggle the playing state. The Player component will handle the effect.
            setIsPlaying(prevIsPlaying => !prevIsPlaying);
        } else {
            // Set the new ayah and ensure it plays.
            setCurrentAyah(ayah);
            setIsPlaying(true);
        }
    };

    const handlePlayPause = () => {
        if (!currentAyah && surahDetails?.ayahs) {
            // If nothing is playing, start from the first Ayah
            setCurrentAyah(surahDetails.ayahs[0]);
            setIsPlaying(true);
            return;
        }
        
        // Simply toggle the playing state. The Player component will handle the effect.
        setIsPlaying(prevIsPlaying => !prevIsPlaying);
    };
    
    const playNext = useCallback(() => {
        if (!currentAyah || !surahDetails) return;
        const currentAyahIndex = surahDetails.ayahs.findIndex(a => a.number === currentAyah.number);
        if (currentAyahIndex < surahDetails.ayahs.length - 1) {
            setCurrentAyah(surahDetails.ayahs[currentAyahIndex + 1]);
            setIsPlaying(true);
        } else {
            // End of surah
            setIsPlaying(false);
        }
    }, [currentAyah, surahDetails]);

    const playPrev = () => {
        if (!currentAyah || !surahDetails) return;
        const currentAyahIndex = surahDetails.ayahs.findIndex(a => a.number === currentAyah.number);
        if (currentAyahIndex > 0) {
            setCurrentAyah(surahDetails.ayahs[currentAyahIndex - 1]);
            setIsPlaying(true);
        }
    };

    const handleAudioEnded = useCallback(() => {
        if (isRepeating && audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(e => console.error("Error re-playing audio:", e));
        } else {
            playNext();
        }
    }, [isRepeating, playNext]);

    const handleBack = () => {
        setSelectedSurah(null);
        setSurahDetails(null);
        setCurrentAyah(null);
        setIsPlaying(false);
    };

    const handleReciterChange = (reciterDef: ReciterDefinition) => {
        setSelectedReciterDef(reciterDef);
        // Default to the first style when the reciter changes
        setSelectedStyle(reciterDef.styles[0]);
    };

    return (
        <div className="min-h-screen text-gray-200">
            <Header 
                onBack={selectedSurah ? handleBack : undefined}
                onPrayerClick={() => setIsPrayerModalOpen(true)}
            />
            <main className="container mx-auto p-4 pb-28">
                {isLoading && <LoadingSpinner />}
                {error && <div className="text-center text-red-400 bg-red-900/50 p-4 rounded-lg">{error}</div>}
                {!isLoading && !error && (
                    <div key={selectedSurah ? `surah-${selectedSurah.number}` : 'list'} className="animate-fade-in">
                        {!selectedSurah ? (
                            <SurahList surahs={surahs} onSelectSurah={handleSelectSurah} />
                        ) : surahDetails ? (
                            <SurahDetail
                                surah={selectedSurah}
                                details={surahDetails}
                                reciters={RECITERS}
                                currentReciterDef={selectedReciterDef}
                                currentStyle={selectedStyle}
                                onReciterChange={handleReciterChange}
                                onStyleChange={setSelectedStyle}
                                onPlayAyah={handlePlayAyah}
                                currentAyahNumber={currentAyah?.numberInSurah}
                                isPlaying={isPlaying}
                                allSurahs={surahs}
                                onSelectSurah={handleSelectSurah}
                            />
                        ) : null}
                    </div>
                )}
            </main>
            {selectedSurah && (
                <Player
                    audioRef={audioRef}
                    surah={selectedSurah}
                    ayah={currentAyah}
                    reciterName={`${selectedReciterDef.name} (${selectedStyle.name})`}
                    isPlaying={isPlaying}
                    onPlayPause={handlePlayPause}
                    onNext={playNext}
                    onPrev={playPrev}
                    onEnded={handleAudioEnded}
                    volume={volume}
                    onVolumeChange={setVolume}
                    isRepeating={isRepeating}
                    onRepeatToggle={() => setIsRepeating(prev => !prev)}
                />
            )}
            <PrayerTimesModal 
                isOpen={isPrayerModalOpen} 
                onClose={() => setIsPrayerModalOpen(false)} 
            />
        </div>
    );
};

export default App;