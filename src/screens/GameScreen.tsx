import React, {useEffect, useState, useRef, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useGame} from '../contexts/GameContext';
import VoiceRecognitionService from '../services/VoiceRecognitionService';
import {GameScreenProps} from '../types/navigation';

type FeedbackType = 'none' | 'correct' | 'incorrect' | 'retry';

export default function GameScreen({navigation}: GameScreenProps) {
  const insets = useSafeAreaInsets();
  const {state, submitAnswer, nextProblem} = useGame();
  const [feedback, setFeedback] = useState<FeedbackType>('none');
  const [isProcessing, setIsProcessing] = useState(false);
  const [recognizedNumber, setRecognizedNumber] = useState<number | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  // StrictMode などで useEffect が二重実行されても、1問につき1回だけ録音開始するためのフラグ
  const startedProblemIndexRef = useRef<number | null>(null);

  const handleNumberRecognized = useCallback(
    (number: number) => {
      if (isProcessing || !state.currentProblem) {
        console.log('処理中または問題なしのためスキップ:', number);
        return;
      }

      console.log(
        '数字を処理します:',
        number,
        '正解:',
        state.currentProblem.answer,
      );
      setIsProcessing(true);
      setRecognizedNumber(number); // 認識された数字を保存

      // 録音は既に停止している（onSpeechEndで停止済み）

      const isCorrect = submitAnswer(number);

      if (isCorrect) {
        setFeedback('correct');
        // 正解時は即座に次の問題へ
        setTimeout(() => {
          setFeedback('none');
          setIsProcessing(false);
          setRecognizedNumber(null); // 次の問題のためにリセット
          nextProblem();
        }, 500);
      } else {
        setFeedback('incorrect');
        // 不正解時も正解時と同じ500ms後に次の問題へ
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
          setFeedback('none');
          setIsProcessing(false);
          setRecognizedNumber(null); // 次の問題のためにリセット
          nextProblem();
        }, 500);
      }
    },
    [isProcessing, state.currentProblem, submitAnswer, nextProblem],
  );

  const startListening = useCallback(async () => {
    // すでに録音中なら二重開始しない
    const isAvailable = VoiceRecognitionService.isAvailable();
    if (isAvailable || isProcessing) {
      return;
    }

    const hasPermission = await VoiceRecognitionService.checkPermissions();
    if (!hasPermission) {
      const granted = await VoiceRecognitionService.requestPermissions();
      if (!granted) {
        console.error('音声認識の権限がありません');
        return;
      }
    }

    await VoiceRecognitionService.startListening({
      onNumberRecognized: handleNumberRecognized,
      onError: error => {
        console.error('音声認識エラー:', error);
        setIsProcessing(false);
      },
      onInvalidInput: () => {
        console.log('無効な入力: もう一回！');
        setFeedback('retry');
        setIsProcessing(false);
        // 1秒後に録音を再開
        setTimeout(() => {
          setFeedback('none');
          startListening();
        }, 1000);
      },
    });
  }, [handleNumberRecognized, isProcessing]);

  const stopListening = async () => {
    await VoiceRecognitionService.stopListening();
  };

  useEffect(() => {
    // 問題が表示されたら録音開始
    if (state.status === 'playing' && state.currentProblem && !isProcessing) {
      if (startedProblemIndexRef.current === state.currentProblemIndex) {
        // すでにこの問題で録音を開始している
        return;
      }
      startedProblemIndexRef.current = state.currentProblemIndex;
      console.log('問題が表示されました。録音を開始します。');
      startListening();
    }

    return () => {
      // クリーンアップ時に録音を必ず停止
      stopListening();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
    // isProcessing と state.currentProblem は条件チェック用なので依存配列に含めない
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentProblemIndex, state.status, startListening]);

  useEffect(() => {
    if (state.status === 'finished') {
      stopListening();
      navigation.navigate('Result');
    }
  }, [state.status, navigation]);

  // 問題が変わったら処理中フラグをリセット
  useEffect(() => {
    setIsProcessing(false);
    setFeedback('none');
    setRecognizedNumber(null);
  }, [state.currentProblemIndex]);

  if (!state.currentProblem) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
        </View>
      </SafeAreaView>
    );
  }

  const problemText = state.currentProblem.numbers.join(' + ');

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity
        style={[styles.backButton, {top: insets.top + 10}]}
        onPress={() => navigation.navigate('Home')}>
        <Text style={styles.backButtonText}>← 戻る</Text>
      </TouchableOpacity>
      <View style={styles.header}>
        <Text style={styles.score}>
          {state.correctCount} / {state.currentProblemIndex + 1}
        </Text>
        <Text style={styles.progress}>
          {state.currentProblemIndex + 1} / {state.totalProblems}
        </Text>
      </View>

      <View style={styles.content}>
        <View style={styles.problemContainer}>
          <Text
            style={styles.problemText}
            numberOfLines={1}
            adjustsFontSizeToFit={true}
            minimumFontScale={0.5}>
            {problemText}
          </Text>
        </View>

        <View style={styles.feedbackContainer}>
          {feedback === 'correct' && (
            <View style={styles.correctFeedback}>
              <Text style={styles.correctMark}>◯</Text>
              {recognizedNumber !== null && (
                <Text style={styles.userAnswer}>
                  あなたの回答：{recognizedNumber}
                </Text>
              )}
            </View>
          )}
          {feedback === 'incorrect' && (
            <View style={styles.incorrectFeedback}>
              <Text style={styles.incorrectMark}>×</Text>
              {recognizedNumber !== null && (
                <Text style={styles.userAnswer}>
                  あなたの回答：{recognizedNumber}
                </Text>
              )}
              <Text style={styles.correctAnswer}>
                正解: {state.currentProblem.answer}
              </Text>
            </View>
          )}
          {feedback === 'retry' && (
            <View style={styles.retryFeedback}>
              <Text style={styles.retryText}>もう一回！</Text>
            </View>
          )}
          {feedback === 'none' && (
            <View style={styles.listeningIndicator}>
              <ActivityIndicator size="small" color="#4CAF50" />
              <Text style={styles.listeningText}>音声を聞いています...</Text>
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  score: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  progress: {
    fontSize: 18,
    color: '#666',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  problemContainer: {
    marginBottom: 60,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  problemText: {
    fontSize: 64,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    flexShrink: 1,
    maxWidth: '100%',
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
  feedbackContainer: {
    minHeight: 150,
    justifyContent: 'center',
    alignItems: 'center',
  },
  correctFeedback: {
    alignItems: 'center',
  },
  correctMark: {
    fontSize: 120,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  userAnswer: {
    fontSize: 24,
    color: '#666',
    marginTop: 10,
  },
  incorrectFeedback: {
    alignItems: 'center',
  },
  incorrectMark: {
    fontSize: 120,
    color: '#F44336',
    fontWeight: 'bold',
  },
  correctAnswer: {
    fontSize: 24,
    color: '#666',
    marginTop: 10,
  },
  listeningIndicator: {
    alignItems: 'center',
  },
  listeningText: {
    fontSize: 18,
    color: '#999',
    marginTop: 10,
  },
  retryFeedback: {
    alignItems: 'center',
  },
  retryText: {
    fontSize: 48,
    color: '#FF9800',
    fontWeight: 'bold',
  },
});
