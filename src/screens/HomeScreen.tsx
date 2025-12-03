import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import {useGame} from '../contexts/GameContext';
import {HomeScreenProps} from '../types/navigation';

const PROBLEM_COUNTS = [10, 20, 30];

export default function HomeScreen({navigation}: HomeScreenProps) {
  const {startGame} = useGame();
  const [selectedCount, setSelectedCount] = useState(10);

  const handleStart = () => {
    startGame(selectedCount);
    navigation.navigate('Game');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>ランニング計算</Text>
        <Text style={styles.subtitle}>4つの数字の足し算を音声で答えよう！</Text>

        <View style={styles.optionsContainer}>
          <Text style={styles.label}>問題数</Text>
          <View style={styles.buttonGroup}>
            {PROBLEM_COUNTS.map(count => (
              <TouchableOpacity
                key={count}
                style={[
                  styles.countButton,
                  selectedCount === count && styles.countButtonActive,
                ]}
                onPress={() => setSelectedCount(count)}>
                <Text
                  style={[
                    styles.countButtonText,
                    selectedCount === count && styles.countButtonTextActive,
                  ]}>
                  {count}問
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity style={styles.startButton} onPress={handleStart}>
          <Text style={styles.startButtonText}>スタート</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 40,
    textAlign: 'center',
  },
  optionsContainer: {
    width: '100%',
    marginBottom: 40,
  },
  label: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 15,
  },
  countButton: {
    paddingHorizontal: 25,
    paddingVertical: 15,
    borderRadius: 10,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#ddd',
  },
  countButtonActive: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E9',
  },
  countButtonText: {
    fontSize: 18,
    color: '#666',
  },
  countButtonTextActive: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  startButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 60,
    paddingVertical: 18,
    borderRadius: 30,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
});
