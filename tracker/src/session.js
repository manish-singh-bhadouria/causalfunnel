/**
 * Session management
 */

import { STORAGE_KEYS, SESSION_DURATION } from './constants.js';

/**
 * Generate a unique session ID
 */
const generateSessionId = () => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 11);
  return `session_${timestamp}_${random}`;
};

/**
 * Check if session is expired
 */
const isSessionExpired = (sessionData) => {
  if (!sessionData || !sessionData.lastActivity) {
    return true;
  }

  const now = Date.now();
  const elapsed = now - sessionData.lastActivity;
  return elapsed > SESSION_DURATION;
};

/**
 * Get or create session ID
 */
export const getSessionId = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SESSION);
    
    if (stored) {
      const sessionData = JSON.parse(stored);
      
      // Check if session is expired
      if (!isSessionExpired(sessionData)) {
        // Update last activity
        sessionData.lastActivity = Date.now();
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(sessionData));
        return sessionData.id;
      }
    }

    // Create new session
    const newSessionId = generateSessionId();
    const sessionData = {
      id: newSessionId,
      createdAt: Date.now(),
      lastActivity: Date.now()
    };

    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(sessionData));
    return newSessionId;

  } catch (error) {
    console.error('Failed to get session ID:', error);
    // Fallback to in-memory session
    return generateSessionId();
  }
};

/**
 * Clear current session
 */
export const clearSession = () => {
  try {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  } catch (error) {
    console.error('Failed to clear session:', error);
  }
};

/**
 * Get session data
 */
export const getSessionData = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to get session data:', error);
  }
  return null;
};
