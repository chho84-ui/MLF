import { useState, useMemo } from 'react';
import type { MatchPair } from '../../types';

interface Props {
  pairs: MatchPair[];
  onAnswer: (correct: boolean) => void;
}

interface RightItem {
  value: string;
  pairIndex: number;
}

function shuffleArray<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

export function MatchPairsQuestion({ pairs, onAnswer }: Props) {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRightIdx, setSelectedRightIdx] = useState<number | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Set<number>>(new Set());
  const [wrongFlash, setWrongFlash] = useState<{ left: string; rightIdx: number } | null>(null);
  const [done, setDone] = useState(false);

  const leftItems = useMemo(() => pairs.map((p) => p.left), [pairs]);

  const rightItems = useMemo<RightItem[]>(
    () => shuffleArray(pairs.map((p, i) => ({ value: p.right, pairIndex: i }))),
    [pairs],
  );

  const leftToPairIndex = useMemo(() => {
    const m: Record<string, number> = {};
    pairs.forEach((p, i) => { m[p.left] = i; });
    return m;
  }, [pairs]);

  const correctMap = useMemo(() => {
    const m: Record<string, string> = {};
    pairs.forEach((p) => { m[p.left] = p.right; });
    return m;
  }, [pairs]);

  const isMatchedLeft = (item: string) => matchedPairs.has(leftToPairIndex[item]);
  const isMatchedRight = (pairIndex: number) => matchedPairs.has(pairIndex);

  const handleLeft = (item: string) => {
    if (isMatchedLeft(item) || done) return;
    setSelectedLeft(item);
    setSelectedRightIdx(null);
  };

  const handleRight = (rightItem: RightItem) => {
    if (isMatchedRight(rightItem.pairIndex) || done) return;
    if (!selectedLeft) { setSelectedRightIdx(rightItem.pairIndex); return; }

    const correct = correctMap[selectedLeft] === rightItem.value;
    if (correct) {
      const newMatched = new Set([...matchedPairs, rightItem.pairIndex]);
      setMatchedPairs(newMatched);
      setSelectedLeft(null);
      setSelectedRightIdx(null);
      if (newMatched.size === pairs.length) {
        setDone(true);
        setTimeout(() => onAnswer(true), 800);
      }
    } else {
      setWrongFlash({ left: selectedLeft, rightIdx: rightItem.pairIndex });
      setTimeout(() => {
        setWrongFlash(null);
        setSelectedLeft(null);
        setSelectedRightIdx(null);
      }, 600);
    }
  };

  const getLeftStyle = (item: string) => {
    if (isMatchedLeft(item)) return 'bg-green-100 border-green-400 text-green-800 scale-95 opacity-80';
    if (wrongFlash?.left === item) return 'bg-red-100 border-red-400 text-red-800 animate-shake';
    if (selectedLeft === item) return 'bg-indigo-100 border-indigo-500 text-indigo-800 scale-105 shadow-md';
    return 'bg-white border-gray-200 text-gray-700 hover:border-indigo-300 hover:bg-indigo-50';
  };

  const getRightStyle = (rightItem: RightItem) => {
    if (isMatchedRight(rightItem.pairIndex)) return 'bg-green-100 border-green-400 text-green-800 scale-95 opacity-80';
    if (wrongFlash?.rightIdx === rightItem.pairIndex) return 'bg-red-100 border-red-400 text-red-800 animate-shake';
    if (selectedRightIdx === rightItem.pairIndex) return 'bg-indigo-100 border-indigo-500 text-indigo-800 scale-105 shadow-md';
    if (selectedLeft) return 'bg-white border-indigo-200 text-gray-700 hover:border-indigo-400 hover:bg-indigo-50 cursor-pointer';
    return 'bg-white border-gray-200 text-gray-500';
  };

  return (
    <div className="flex flex-col gap-3">
      {selectedLeft && (
        <p className="text-center text-sm text-indigo-600 font-medium animate-bounce-in">
          Valgt: <span className="font-bold">"{selectedLeft}"</span> — velg nå riktig svar →
        </p>
      )}
      {!selectedLeft && !done && (
        <p className="text-center text-sm text-gray-400">Trykk på et uttrykk til venstre for å starte</p>
      )}
      {done && (
        <p className="text-center text-lg font-black text-green-600 animate-bounce-in">Alle par riktige! 🎉</p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          {leftItems.map((item) => (
            <button
              key={item}
              onClick={() => handleLeft(item)}
              disabled={isMatchedLeft(item) || done}
              className={`border-2 rounded-2xl px-4 py-3 text-center font-bold text-sm transition-all duration-150 ${getLeftStyle(item)}`}
            >
              {isMatchedLeft(item) && <span className="mr-1">✅</span>}
              {item}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          {rightItems.map((rightItem) => (
            <button
              key={rightItem.pairIndex}
              onClick={() => handleRight(rightItem)}
              disabled={isMatchedRight(rightItem.pairIndex) || done}
              className={`border-2 rounded-2xl px-4 py-3 text-center font-bold text-sm transition-all duration-150 ${getRightStyle(rightItem)}`}
            >
              {isMatchedRight(rightItem.pairIndex) && <span className="mr-1">✅</span>}
              {rightItem.value}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-center gap-2 mt-1">
        {pairs.map((_, i) => (
          <div
            key={i}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              matchedPairs.has(i) ? 'bg-green-500 scale-110' : 'bg-gray-200'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
