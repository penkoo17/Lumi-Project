import type { VoicePersona } from '../services/voice';

const KEY = 'lumi.voice-persona.v1';
export const VOICE_PERSONA_EVENT = 'lumi:voice-persona-change';

export function loadVoicePersona(): VoicePersona {
  try {
    return localStorage.getItem(KEY) === 'nala' ? 'nala' : 'hiro';
  } catch {
    return 'hiro';
  }
}

export function saveVoicePersona(persona: VoicePersona): void {
  try {
    localStorage.setItem(KEY, persona);
  } catch {
    // storage unavailable
  }
  window.dispatchEvent(new CustomEvent(VOICE_PERSONA_EVENT, { detail: persona }));
}
