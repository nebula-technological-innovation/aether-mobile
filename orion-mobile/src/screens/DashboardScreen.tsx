import { useNavigation } from '@react-navigation/native';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';

const cards = [
  { title: 'Terminal', desc: 'Local shell', screen: 'Terminal', color: '#58a6ff' },
  { title: 'AI Chat', desc: 'Code generation & Q&A', screen: 'Chat', color: '#3fb950' },
  { title: 'SSH', desc: 'Connect to servers', screen: 'SSH', color: '#d29922' },
  { title: 'Providers', desc: 'Manage AI backends', screen: 'Dashboard', color: '#bc8cff' },
];

export function DashboardScreen() {
  const navigation = useNavigation<any>();

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.title}>Orion AI</Text>
      <Text style={styles.subtitle}>Aether Tech AI — Mobile</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 20 }}>
        {cards.map((card) => (
          <TouchableOpacity
            key={card.title}
            style={[styles.card, { borderLeftColor: card.color }]}
            onPress={() => navigation.navigate(card.screen)}
          >
            <Text style={styles.cardTitle}>{card.title}</Text>
            <Text style={styles.cardDesc}>{card.desc}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1117' },
  title: { fontSize: 24, fontWeight: '700', color: '#d6a94e' },
  subtitle: { fontSize: 13, color: '#8b949e', marginTop: 2 },
  card: {
    width: '47%',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#30363d',
    backgroundColor: '#161b22',
    borderLeftWidth: 3,
  },
  cardTitle: { fontSize: 15, fontWeight: '600', color: '#c9d1d9' },
  cardDesc: { fontSize: 12, color: '#8b949e', marginTop: 4 },
});
