import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Switch, Alert } from 'react-native';

const SERVER_IP = 'http://192.168.100.47';

export default function App() {
  const [led1, setLed1] = useState(false);
  const [led2, setLed2] = useState(false);
  const [loading1, setLoading1] = useState(true);
  const [loading2, setLoading2] = useState(true);

  useEffect(() => {
    const fetchStatus = async (num: number, setState: (value: boolean) => void, setLoading: (value: boolean) => void) => {
      try {
        const res = await fetch(`${SERVER_IP}/status${num}`);
        const text = await res.text();
        setState(text.trim() === 'on');
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        Alert.alert(`Ошибка загрузки статуса светодиода ${num}`, errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchStatus(1, setLed1, setLoading1);
    fetchStatus(2, setLed2, setLoading2);

    const intervalId = setInterval(() => {
      fetchStatus(1, setLed1, () => { });
      fetchStatus(2, setLed2, () => { });
    }, 3000);

    return () => clearInterval(intervalId);
  }, []);

  const toggleLed = async (num: number, value: boolean) => {
    try {
      const url = `${SERVER_IP}/${value ? 'on' : 'off'}${num}`;
      await fetch(url);
      if (num === 1) setLed1(value);
      else setLed2(value);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      Alert.alert(`Ошибка управления светодиодом ${num}`, errorMessage);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.ledContainer}>
        <View style={styles.labelContainer}>
          <Text style={styles.labelTitle}>Светодиод 1</Text>
          <Text style={styles.labelSubtitle}>(0.1 сек)</Text>
        </View>
        <Switch
          style={styles.switch}
          value={led1}
          onValueChange={val => toggleLed(1, val)}
          disabled={loading1}
          trackColor={{ false: '#ccc', true: '#4CAF50' }}
          thumbColor={led1 ? '#2E7D32' : '#f4f3f4'}
        />
      </View>

      <View style={styles.ledContainer}>
        <View style={styles.labelContainer}>
          <Text style={styles.labelTitle}>Светодиод 2</Text>
          <Text style={styles.labelSubtitle}>(2 сек)</Text>
        </View>
        <Switch
          style={styles.switch}
          value={led2}
          onValueChange={val => toggleLed(2, val)}
          disabled={loading2}
          trackColor={{ false: '#ccc', true: '#4CAF50' }}
          thumbColor={led2 ? '#2E7D32' : '#f4f3f4'}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  ledContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    backgroundColor: '#f9f9f9',
    shadowColor: '#00000022',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  labelContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
  },
  labelTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#333',
  },
  labelSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 3,
  },
  switch: {
    transform: [{ scaleX: 1.2 }, { scaleY: 1.2 }],
  },
});
