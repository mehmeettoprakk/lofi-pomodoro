let audioContext: AudioContext | null = null;

// Tarayıcılar ses ve bildirim iznini yalnızca kullanıcı tıklamasında verir,
// bu yüzden timer başlatılırken çağrılır.
export const prepareAlerts = () => {
  try {
    audioContext ??= new AudioContext();
    void audioContext.resume();
  } catch {
    // Web Audio yoksa ses olmadan devam et
  }

  if ("Notification" in window && Notification.permission === "default") {
    void Notification.requestPermission();
  }
};

// Üç notalık kısa zil
export const playChime = (volume: number) => {
  if (!audioContext || volume === 0) return;
  const context = audioContext;
  const peak = Math.max(volume, 0.2) * 0.5;

  [523.25, 659.25, 783.99].forEach((frequency, index) => {
    const start = context.currentTime + index * 0.25;
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.2);

    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + 1.2);
  });
};

export const showNotification = (title: string, body: string) => {
  if (!("Notification" in window) || Notification.permission !== "granted") {
    return;
  }
  try {
    new Notification(title, { body });
  } catch {
    // Android Chrome sayfa içinden bildirim oluşturmaya izin vermiyor
  }
};
