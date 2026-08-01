import Constants from 'expo-constants';
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const MODELS = [
  { id: 'orion', name: 'Orion', icon: '⚡', desc: 'Code Generation' },
  { id: 'vega', name: 'Vega', icon: '🧠', desc: 'Reasoning' },
  { id: 'hunter', name: 'Hunter', icon: '🎯', desc: 'Deep Planning' },
  { id: 'healer', name: 'Healer', icon: '💚', desc: 'Multimodal' },
  { id: 'nova', name: 'Nova', icon: '👁️', desc: 'Vision' },
];

const API_URL = Constants.expoConfig?.extra?.apiUrl || 'http://localhost:8090';

export default function AetherChat() {
  const [messages, setMessages] = useState([
    {
      id: '1',
      role: 'assistant',
      content: "🤖 Hello! I'm Aether. How can I help you today?",
      model: 'orion',
    },
  ]);
  const [input, setInput] = useState('');
  const [model, setModel] = useState('orion');
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg = { id: Date.now().toString(), role: 'user', content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer aether-mobile-key',
        },
        body: JSON.stringify({
          model: `aether-${model}-v1`,
          messages: [
            ...messages.map((m) => ({ role: m.role, content: m.content })),
            { role: 'user', content: input },
          ],
          max_tokens: 2000,
        }),
      });

      const data = await response.json();
      const aiMsg = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.choices?.[0]?.message?.content || 'No response',
        model,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'assistant',
          content: `Error: ${error.message}. Make sure OpenClaw is running.`,
          model,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>🤖 Aether Chat</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.modelSelector}>
          {MODELS.map((m) => (
            <TouchableOpacity
              key={m.id}
              style={[styles.modelBtn, model === m.id && styles.modelBtnActive]}
              onPress={() => setModel(m.id)}
            >
              <Text style={styles.modelIcon}>{m.icon}</Text>
              <Text style={[styles.modelName, model === m.id && styles.modelNameActive]}>
                {m.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={styles.messages}>
        {messages.map((msg) => (
          <View
            key={msg.id}
            style={[styles.message, msg.role === 'user' ? styles.userMsg : styles.aiMsg]}
          >
            <Text style={styles.msgRole}>{msg.role === 'user' ? '👤' : '🤖'}</Text>
            <Text style={styles.msgContent}>{msg.content}</Text>
          </View>
        ))}
        {loading && <Text style={styles.loading}>🤖 Thinking...</Text>}
      </ScrollView>

      <View style={styles.inputArea}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Ask anything..."
          placeholderTextColor="#666"
          multiline
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage} disabled={loading}>
          <Text style={styles.sendBtnText}>➤</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1117' },
  header: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#21262d' },
  logo: { fontSize: 24, fontWeight: 'bold', color: '#58a6ff', marginBottom: 12 },
  modelSelector: { flexDirection: 'row' },
  modelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    marginRight: 8,
    backgroundColor: '#161b22',
    borderRadius: 20,
  },
  modelBtnActive: { backgroundColor: '#238636' },
  modelIcon: { fontSize: 16, marginRight: 4 },
  modelName: { color: '#8b949e', fontSize: 12 },
  modelNameActive: { color: '#fff' },
  messages: { flex: 1, padding: 16 },
  message: { flexDirection: 'row', marginBottom: 16, padding: 12, borderRadius: 12 },
  userMsg: { backgroundColor: '#1f6feb', alignSelf: 'flex-end', maxWidth: '80%' },
  aiMsg: { backgroundColor: '#161b22', alignSelf: 'flex-start', maxWidth: '80%' },
  msgRole: { marginRight: 8, fontSize: 16 },
  msgContent: { flex: 1, color: '#c9d1d9', fontSize: 14 },
  loading: { color: '#8b949e', textAlign: 'center', marginTop: 20 },
  inputArea: { flexDirection: 'row', padding: 12, borderTopWidth: 1, borderTopColor: '#21262d' },
  input: {
    flex: 1,
    backgroundColor: '#161b22',
    color: '#c9d1d9',
    padding: 12,
    borderRadius: 24,
    maxHeight: 100,
  },
  sendBtn: {
    width: 48,
    height: 48,
    backgroundColor: '#238636',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  sendBtnText: { fontSize: 20, color: '#fff' },
});
