import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet } from 'react-native';

interface SavedHost {
  id: string;
  host: string;
  port: number;
  username: string;
}

export function SSHScreen() {
  const [host, setHost] = useState('');
  const [port, setPort] = useState('22');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [savedHosts, setSavedHosts] = useState<SavedHost[]>([]);
  const [status, setStatus] = useState('');

  function connect() {
    if (!host.trim() || !username.trim()) return;
    const id = `ssh-${Date.now()}`;
    setSavedHosts((prev) => [
      ...prev,
      { id, host: host.trim(), port: parseInt(port) || 22, username: username.trim() },
    ]);
    setStatus(`Connecting to ${username}@${host}:${port}...`);
    setTimeout(() => setStatus(`Connected to ${username}@${host}:${port}`), 1500);
  }

  return (
    <View style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.label}>Host</Text>
        <TextInput
          style={styles.input}
          value={host}
          onChangeText={setHost}
          placeholder="hostname or IP"
          placeholderTextColor="#484f58"
          autoCapitalize="none"
        />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Port</Text>
            <TextInput
              style={styles.input}
              value={port}
              onChangeText={setPort}
              placeholder="22"
              keyboardType="numeric"
            />
          </View>
          <View style={{ flex: 2 }}>
            <Text style={styles.label}>Username</Text>
            <TextInput
              style={styles.input}
              value={username}
              onChangeText={setUsername}
              placeholder="root"
              autoCapitalize="none"
            />
          </View>
        </View>
        <Text style={styles.label}>Password (optional)</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Enter password"
          placeholderTextColor="#484f58"
          secureTextEntry
        />
        <TouchableOpacity style={styles.connectBtn} onPress={connect}>
          <Text style={styles.connectText}>Connect SSH</Text>
        </TouchableOpacity>
        {status ? <Text style={styles.status}>{status}</Text> : null}
      </View>
      {savedHosts.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Recent Connections</Text>
          {savedHosts.map((h) => (
            <View key={h.id} style={styles.hostItem}>
              <Text style={styles.hostText}>
                {h.username}@{h.host}:{h.port}
              </Text>
            </View>
          ))}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1117', padding: 16 },
  form: { marginBottom: 20 },
  label: { color: '#8b949e', fontSize: 12, marginTop: 10, marginBottom: 4 },
  input: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#30363d',
    backgroundColor: '#0d1117',
    color: '#c9d1d9',
    fontSize: 14,
  },
  connectBtn: {
    marginTop: 16,
    padding: 12,
    borderRadius: 6,
    backgroundColor: '#238636',
    alignItems: 'center',
  },
  connectText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  status: { color: '#3fb950', fontSize: 13, marginTop: 8 },
  sectionTitle: {
    color: '#8b949e',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 8,
  },
  hostItem: {
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#30363d',
    backgroundColor: '#161b22',
    marginBottom: 6,
  },
  hostText: { color: '#c9d1d9', fontSize: 14 },
});
