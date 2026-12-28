import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const STORAGE_KEY = 'sweet-diary-entries-v1';
const MOODS = ['🥰', '😊', '🌸', '🍰', '💭'];

export default function App() {
  const [entries, setEntries] = useState([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [mood, setMood] = useState(MOODS[0]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setEntries(JSON.parse(raw));
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries)).catch(() => {});
  }, [entries, loaded]);

  const addEntry = () => {
    if (!title.trim() && !body.trim()) {
      Alert.alert('先写点什么吧', '标题和内容至少填一个哦。');
      return;
    }
    const now = new Date();
    setEntries((prev) => [
      {
        id: String(now.getTime()),
        title: title.trim() || '无标题',
        body: body.trim(),
        mood,
        date: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
          now.getDate()
        ).padStart(2, '0')}`,
      },
      ...prev,
    ]);
    setTitle('');
    setBody('');
  };

  const removeEntry = (id) => {
    Alert.alert('删除这篇日记？', '删掉就找不回来啦。', [
      { text: '取消', style: 'cancel' },
      { text: '删除', style: 'destructive', onPress: () => setEntries((p) => p.filter((e) => e.id !== id)) },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="dark" />
      <Text style={styles.header}>xiu 宝的甜蜜日记 ❤️</Text>
      <Text style={styles.sub}>把每一天的甜，都记下来</Text>

      <View style={styles.card}>
        <View style={styles.moodRow}>
          {MOODS.map((m) => (
            <Pressable
              key={m}
              onPress={() => setMood(m)}
              style={[styles.moodBtn, mood === m && styles.moodBtnActive]}
            >
              <Text style={styles.moodText}>{m}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput
          style={styles.titleInput}
          placeholder="今天的标题…"
          placeholderTextColor="#c9a0ae"
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={styles.bodyInput}
          placeholder="今天发生了什么甜甜的事？"
          placeholderTextColor="#c9a0ae"
          value={body}
          onChangeText={setBody}
          multiline
        />
        <Pressable style={styles.addBtn} onPress={addEntry}>
          <Text style={styles.addBtnText}>记下来 💌</Text>
        </Pressable>
      </View>

      <FlatList
        data={entries}
        keyExtractor={(e) => e.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>还没有日记，写下第一篇吧 🌸</Text>}
        renderItem={({ item }) => (
          <Pressable style={styles.entry} onLongPress={() => removeEntry(item.id)}>
            <View style={styles.entryHead}>
              <Text style={styles.entryTitle}>
                {item.mood} {item.title}
              </Text>
              <Text style={styles.entryDate}>{item.date}</Text>
            </View>
            {!!item.body && <Text style={styles.entryBody}>{item.body}</Text>}
            <Text style={styles.hint}>长按可删除</Text>
          </Pressable>
        )}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff5f7', paddingTop: 64, paddingHorizontal: 20 },
  header: { fontSize: 26, fontWeight: '700', color: '#a4133c', textAlign: 'center' },
  sub: { fontSize: 14, color: '#c9184a', textAlign: 'center', marginTop: 6, marginBottom: 18 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    shadowColor: '#ff8fab',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  moodRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  moodBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: '#ffe5ec' },
  moodBtnActive: { backgroundColor: '#ff8fab' },
  moodText: { fontSize: 18 },
  titleInput: { fontSize: 17, fontWeight: '600', color: '#590d22', paddingVertical: 8 },
  bodyInput: { fontSize: 15, color: '#590d22', minHeight: 72, textAlignVertical: 'top', paddingVertical: 8 },
  addBtn: { backgroundColor: '#ff4d6d', borderRadius: 999, paddingVertical: 12, marginTop: 8 },
  addBtnText: { color: '#fff', fontSize: 16, fontWeight: '700', textAlign: 'center' },
  list: { paddingVertical: 16, gap: 12, paddingBottom: 40 },
  empty: { textAlign: 'center', color: '#c9184a', marginTop: 24 },
  entry: { backgroundColor: '#ffffff', borderRadius: 16, padding: 16 },
  entryHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  entryTitle: { fontSize: 16, fontWeight: '700', color: '#a4133c', flexShrink: 1 },
  entryDate: { fontSize: 12, color: '#c9a0ae' },
  entryBody: { fontSize: 15, color: '#590d22', marginTop: 8, lineHeight: 22 },
  hint: { fontSize: 11, color: '#e0b7c2', marginTop: 10 },
});
