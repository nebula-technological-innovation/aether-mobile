import { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const API_BASE = 'http://localhost:8092';

export function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hello! I am Orion, your AI coding assistant.' },
  ]);
  const [input, setInput] = useState('');
  const flatRef = useRef<FlatList>(null);

  async function send() {
    if (!input.trim()) return;
    const userMsg: Message = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMsg, { role: 'assistant', content: 'Thinking...' }]);
    setInput('');
    try {
      const res = await fetch(`${API_BASE}/v1/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'qwen3:latest',
          messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.content })),
          max_tokens: 4096,
        }),
      });
      const data = await res.json();
      const reply = data.choices?.[0]?.message?.content || data.content || 'No response';
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: 'assistant', content: reply },
      ]);
    } catch (e) {
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: 'assistant', content: `Error: ${(e as Error).message}` },
      ]);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <FlatList
        ref={flatRef}
        data={messages}
        keyExtractor={(_, i) => String(i)}
        style={styles.list}
        onContentSizeChange={() => flatRef.current?.scrollToEnd()}
        renderItem={({ item }) => (
          <View style={[styles.msg, item.role === 'user' ? styles.userMsg : styles.assistantMsg]}>
            <Text style={styles.msgText}>{item.content}</Text>
          </View>
        )}
      />
      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Ask Orion..."
          placeholderTextColor="#484f58"
          onSubmitEditing={send}
          returnKeyType="send"
        />
        <TouchableOpacity style={styles.sendBtn} onPress={send}>
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1117' },
  list: { flex: 1, padding: 12 },
  msg: { padding: 10, borderRadius: 8, marginBottom: 8, maxWidth: '85%' },
  userMsg: {
    backgroundColor: '#1f2937',
    alignSelf: 'flex-end',
    borderWidth: 1,
    borderColor: '#30363d',
  },
  assistantMsg: {
    backgroundColor: '#0d1117',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#30363d',
    borderLeftWidth: 3,
    borderLeftColor: '#58a6ff',
  },
  msgText: { color: '#c9d1d9', fontSize: 14, lineHeight: 20 },
  inputBar: {
    flexDirection: 'row',
    padding: 8,
    borderTopWidth: 1,
    borderTopColor: '#30363d',
    backgroundColor: '#161b22',
  },
  input: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#30363d',
    backgroundColor: '#0d1117',
    color: '#c9d1d9',
    fontSize: 14,
  },
  sendBtn: {
    marginLeft: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    backgroundColor: '#238636',
    justifyContent: 'center',
  },
  sendText: { color: '#fff', fontWeight: '600', fontSize: 14 },
});
