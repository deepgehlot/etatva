import { useEffect, useRef, useState } from "react";

export const useExpiryTimer = (initialTime: number) => {
  const [secondsLeft, setSecondsLeft] = useState(initialTime);
  const [hasExpired, setHasExpired] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!isRunning) return;

    if (secondsLeft <= 0) {
      setHasExpired(true);
      setIsRunning(false);
      clearInterval(intervalRef.current!);
      return;
    }

    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          setHasExpired(true);
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current!);
  }, [isRunning]);

  const startTimer = () => {
    if (!isRunning) {
      setIsRunning(true);
      setHasExpired(false);
    }
  };

  const endTimer = () => {
    clearInterval(intervalRef.current!);
    setIsRunning(false);
    setHasExpired(true);
  };

  const resetTimer = (newTime = initialTime) => {
    clearInterval(intervalRef.current!);
    setSecondsLeft(newTime);
    setIsRunning(false);
    setHasExpired(false);
  };

  const formatTime = (timeInSeconds: number) => {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = timeInSeconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

  return {
    timeFormatted: formatTime(secondsLeft),
    secondsLeft,
    hasExpired,
    isRunning,
    startTimer,
    endTimer,
    resetTimer,
  };
};
