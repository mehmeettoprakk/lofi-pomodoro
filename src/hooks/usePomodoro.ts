import { useState, useEffect, useCallback, useRef } from "react";

export type PomodoroMode = "work" | "break";

export const usePomodoro = (
  initialDuration: number,
  initialBreakDuration: number,
  onComplete?: (finishedMode: PomodoroMode) => void
) => {
  const [mode, setMode] = useState<PomodoroMode>("work");
  const [isActive, setIsActive] = useState(false);
  const [duration, setDuration] = useState(initialDuration);
  const [breakDuration, setBreakDuration] = useState(initialBreakDuration);
  const [timeLeft, setTimeLeft] = useState(initialDuration * 60); // saniye cinsinden

  // Sayaç effect'i yeniden kurulmadan güncel değerlere erişebilsin diye
  const timeLeftRef = useRef(timeLeft);
  const breakDurationRef = useRef(breakDuration);
  const durationRef = useRef(duration);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    timeLeftRef.current = timeLeft;
    breakDurationRef.current = breakDuration;
    durationRef.current = duration;
    onCompleteRef.current = onComplete;
  });

  // Kalan süre bitiş saatinden hesaplanır: arka plandaki sekmede
  // setInterval yavaşlasa bile sayaç geri kalmaz.
  useEffect(() => {
    if (!isActive) return;

    const endsAt = Date.now() + timeLeftRef.current * 1000;

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));

      if (remaining > 0) {
        setTimeLeft(remaining);
        return;
      }

      clearInterval(interval);
      if (mode === "work") {
        // Odak bitti: mola kendiliğinden başlar
        setMode("break");
        setTimeLeft(breakDurationRef.current * 60);
      } else {
        // Mola bitti: yeni tur kullanıcıyı bekler
        setMode("work");
        setTimeLeft(durationRef.current * 60);
        setIsActive(false);
      }
      onCompleteRef.current?.(mode);
    }, 250);

    return () => clearInterval(interval);
  }, [isActive, mode]);

  // Timer'ı başlat/durdur
  const toggleTimer = useCallback(() => {
    setIsActive((prev) => !prev);
  }, []);

  // Timer'ı sıfırla (moladaysa odak moduna döner)
  const resetTimer = useCallback(() => {
    setIsActive(false);
    setMode("work");
    setTimeLeft(duration * 60);
  }, [duration]);

  // Odak süresini değiştir
  const updateDuration = useCallback(
    (newDuration: number) => {
      setDuration(newDuration);
      if (mode === "work") {
        setTimeLeft(newDuration * 60);
        setIsActive(false);
      }
    },
    [mode]
  );

  // Mola süresini değiştir
  const updateBreakDuration = useCallback(
    (newDuration: number) => {
      setBreakDuration(newDuration);
      if (mode === "break") {
        setTimeLeft(newDuration * 60);
        setIsActive(false);
      }
    },
    [mode]
  );

  return {
    mode,
    isActive,
    minutes: Math.floor(timeLeft / 60),
    seconds: timeLeft % 60,
    duration,
    breakDuration,
    isLoading: false,
    toggleTimer,
    resetTimer,
    updateDuration,
    updateBreakDuration,
  };
};
