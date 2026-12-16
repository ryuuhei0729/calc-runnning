import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useGame} from '../contexts/GameContext';
import {ResultScreenProps} from '../types/navigation';

export default function ResultScreen({navigation}: ResultScreenProps) {
  const insets = useSafeAreaInsets();
  const {state, resetGame} = useGame();

  const handleRestart = () => {
    resetGame();
    navigation.navigate('Home');
  };

  const totalAnswered = state.correctCount + state.incorrectCount;
  const accuracy =
    totalAnswered > 0
      ? Math.round((state.correctCount / totalAnswered) * 100)
      : 0;

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity
        style={[styles.backButton, {top: insets.top + 10}]}
        onPress={() => navigation.navigate('Home')}>
        <Text style={styles.backButtonText}>← 戻る</Text>
      </TouchableOpacity>
      <View style={styles.content}>
        <Text style={styles.title}>結果</Text>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>正解数</Text>
            <Text style={[styles.statValue, styles.correctValue]}>
              {state.correctCount}
            </Text>
          </View>

          <View style={styles.statItem}>
            <Text style={styles.statLabel}>不正解数</Text>
            <Text style={[styles.statValue, styles.incorrectValue]}>
              {state.incorrectCount}
            </Text>
          </View>

          <View style={styles.statItem}>
            <Text style={styles.statLabel}>正答率</Text>
            <Text style={styles.statValue}>{accuracy}%</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.restartButton} onPress={handleRestart}>
          <Text style={styles.restartButtonText}>もう一度</Text>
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
    marginBottom: 50,
  },
  statsContainer: {
    width: '100%',
    marginBottom: 50,
  },
  statItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 30,
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  statLabel: {
    fontSize: 24,
    color: '#666',
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
  },
  correctValue: {
    color: '#4CAF50',
  },
  incorrectValue: {
    color: '#F44336',
  },
  restartButton: {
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
  restartButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  backButton: {
    position: 'absolute',
    left: 20,
    zIndex: 1000,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  backButtonText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
  },
});
