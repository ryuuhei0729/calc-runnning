export interface Problem {
  numbers: [number, number, number, number];
  answer: number;
}

/**
 * ランダムに4つの一桁数字（1-9）を生成し、その合計を計算する
 */
export function generateProblem(): Problem {
  const numbers: [number, number, number, number] = [
    Math.floor(Math.random() * 9) + 1, // 1-9
    Math.floor(Math.random() * 9) + 1,
    Math.floor(Math.random() * 9) + 1,
    Math.floor(Math.random() * 9) + 1,
  ];

  const answer = numbers[0] + numbers[1] + numbers[2] + numbers[3];

  return {
    numbers,
    answer,
  };
}
