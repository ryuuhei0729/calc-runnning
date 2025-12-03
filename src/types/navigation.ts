import {NativeStackScreenProps} from '@react-navigation/native-stack';

export type RootStackParamList = {
  Home: undefined;
  Game: undefined;
  Result: undefined;
};

export type HomeScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'Home'
>;
export type GameScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'Game'
>;
export type ResultScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'Result'
>;
