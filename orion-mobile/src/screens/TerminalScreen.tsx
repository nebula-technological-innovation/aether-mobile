import { useState } from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';

export function TerminalScreen() {
  const [output, setOutput] = useState<string[]>([
    '╔══════════════════════════════════╗',
    '║  Orion Terminal — Aether Tech AI ║',
    '╚══════════════════════════════════╝',
    '',
  ]);
  const [input, setInput] = useState('');

  function sendCommand() {
    if (!input.trim()) return;
    setOutput((prev) => [
      ...prev,
      `$ ${input}`,
      `(mobile terminal — SSH gateway at localhost:8222)`,
    ]);
    setInput('');
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={[styles.dot, { backgroundColor: '#3fb950' }]} />
        <Text style={styles.headerText}>Local Terminal</Text>
      </View>
      <View style={styles.output}>
        {output.map((line, i) => (
          <Text key={i} style={styles.outputText}>
            {line}
          </Text>
        ))}
      </View>
      <View style={styles.inputBar}>
        <Text style={styles.prompt}>$</Text>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={sendCommand}
          placeholder="Type a command..."
          placeholderTextColor="#484f58"
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1117' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#161b22',
    borderBottomWidth: 1,
    borderBottomColor: '#30363d',
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  headerText: { color: '#8b949e', fontSize: 12 },
  output: { flex: 1, padding: 12 },
  outputText: { color: '#c9d1d9', fontSize: 12, fontFamily: 'monospace', lineHeight: 18 },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: '#30363d',
    backgroundColor: '#161b22',
  },
  prompt: { color: '#3fb950', fontSize: 13, fontFamily: 'monospace', marginRight: 6 },
  input: { flex: 1, color: '#c9d1d9', fontSize: 13, fontFamily: 'monospace' },
});
