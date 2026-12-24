import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

const STORAGE_KEY_AUTO_SPEAK = 'cymbalmart.voice.autoSpeak.v1';

interface UseVoiceAssistantOptions {
  onFinalTranscript: (text: string) => void;
}

export function useVoiceAssistant({ onFinalTranscript }: UseVoiceAssistantOptions) {
  const recognitionSupported = Boolean(getSpeechRecognitionConstructor());
  const synthesisSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_AUTO_SPEAK) === 'true';
    } catch {
      return false;
    }
  });

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalCallbackRef = useRef(onFinalTranscript);

  useEffect(() => {
    finalCallbackRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_AUTO_SPEAK, autoSpeak ? 'true' : 'false');
    } catch {
      // Ignore storage errors
    }
  }, [autoSpeak]);

  const stopSpeaking = useCallback(() => {
    if (!synthesisSupported) return;
    window.speechSynthesis.cancel();
    setSpeakingMessageId(null);
  }, [synthesisSupported]);

  const speak = useCallback(
    (text: string, messageId = 'auto') => {
      if (!synthesisSupported) return;
      const clean = text.trim();
      if (!clean) return;
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.onstart = () => setSpeakingMessageId(messageId);
      utterance.onend = () => setSpeakingMessageId(null);
      utterance.onerror = () => setSpeakingMessageId(null);
      window.speechSynthesis.speak(utterance);
    },
    [synthesisSupported],
  );

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors when already inactive
      }
    }
    setIsListening(false);
    setInterimTranscript('');
  }, []);

  const startListening = useCallback(() => {
    const Ctor = getSpeechRecognitionConstructor();
    if (!Ctor) {
      setVoiceError(
        'Voice input is not supported in this browser. Please type your request using the manual text box below.',
      );
      return;
    }

    stopSpeaking();
    setVoiceError(null);
    setInterimTranscript('');

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore cleanup errors
      }
    }

    try {
      const recognition = new Ctor();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceError(null);
      };

      recognition.onresult = (event) => {
        let interim = '';
        let finalText = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const phrase = result[0]?.transcript || '';
          if (result.isFinal) {
            finalText += phrase;
          } else {
            interim += phrase;
          }
        }
        setInterimTranscript(interim.trim());
        const trimmedFinal = finalText.trim();
        if (trimmedFinal) {
          setInterimTranscript('');
          finalCallbackRef.current(trimmedFinal);
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        setInterimTranscript('');
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceError(
            'Microphone access was blocked. Allow microphone permissions in your browser or use the text box below.',
          );
        } else if (event.error === 'no-speech') {
          setVoiceError('No speech detected. Tap the microphone to try again or type your request.');
        } else if (event.error === 'audio-capture') {
          setVoiceError('No microphone detected. Please use the manual text input below.');
        } else if (event.error !== 'aborted') {
          setVoiceError('Voice input paused unexpectedly. Please try again or type your request below.');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceError('Could not start voice input. Please use the manual text box below.');
    }
  }, [stopSpeaking]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  const clearVoiceError = useCallback(() => setVoiceError(null), []);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore unmount cleanup errors
        }
      }
      if (synthesisSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [synthesisSupported]);

  return {
    recognitionSupported,
    synthesisSupported,
    isListening,
    interimTranscript,
    voiceError,
    speakingMessageId,
    autoSpeak,
    setAutoSpeak,
    speak,
    stopSpeaking,
    startListening,
    stopListening,
    toggleListening,
    clearVoiceError,
  };
}
