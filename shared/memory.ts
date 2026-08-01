/**
 * Shared Memory Module for Mobile Apps
 *
 * Provides memory persistence using the Nebula memory-server
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const MEMORY_SERVER_URL = 'http://localhost:8056';
const MEMORY_API_KEY = 'nebula-memory-key';
const SESSION_ID_KEY = 'mobile_chat_session_id';

/**
 * Get or create a session ID
 */
export async function getOrCreateSessionId(): Promise<string> {
  const stored = await AsyncStorage.getItem(SESSION_ID_KEY);
  if (stored) return stored;
  const newId =
    Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  await AsyncStorage.setItem(SESSION_ID_KEY, newId);
  return newId;
}

/**
 * Store a message in the memory server
 */
export async function storeMessage(
  sessionId: string,
  message: any,
  projectId: string,
): Promise<void> {
  try {
    await fetch(`${MEMORY_SERVER_URL}/v1/memory/store`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': MEMORY_API_KEY,
      },
      body: JSON.stringify({
        namespace: 'mobile-chat',
        session_id: sessionId,
        key: `msg:${message.id}`,
        value: { ...message, projectId },
        service_name: 'mobile-aether-chat',
        ttl_seconds: 86400, // 24 hours
      }),
    });
  } catch (err) {
    console.error('Failed to store message in memory-server:', err);
  }
}

/**
 * Load messages for a project from the memory server
 */
export async function loadMessagesForProject(sessionId: string, projectId: string): Promise<any[]> {
  try {
    const res = await fetch(`${MEMORY_SERVER_URL}/v1/memory/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': MEMORY_API_KEY,
      },
      body: JSON.stringify({
        namespace: 'mobile-chat',
        session_id: sessionId,
        limit: 2000,
      }),
    });

    if (!res.ok) return [];

    const data = await res.json();
    return (data.results || [])
      .filter((r: any) => r.value?.projectId === projectId)
      .sort((a: any, b: any) => {
        const aTime = a.created_at || '';
        const bTime = b.created_at || '';
        return aTime.localeCompare(bTime);
      })
      .map((r: any) => r.value);
  } catch {
    return [];
  }
}

/**
 * Clear all memory for the current session
 */
export async function clearSessionMemory(sessionId: string): Promise<void> {
  try {
    const res = await fetch(`${MEMORY_SERVER_URL}/v1/memory/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': MEMORY_API_KEY,
      },
      body: JSON.stringify({
        namespace: 'mobile-chat',
        session_id: sessionId,
        limit: 10000,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      for (const entry of data.results || []) {
        await fetch(`${MEMORY_SERVER_URL}/v1/memory/${entry.id}`, {
          method: 'DELETE',
          headers: { 'X-API-Key': MEMORY_API_KEY },
        });
      }
    }
  } catch (err) {
    console.error('Failed to clear session memory:', err);
  }
}
