'use client';

import { useState } from 'react';

type GameScreen = 'lobby' | 'duel';
type Player = {
  id: string;
  name: string;
  health: number;
  prediction: 'YES' | 'NO' | null;
  confidence: number;
};

// Mock prediction events
const mockEvents = [
  { id: 1, question: "Will BTC be above $95,000 in 15 minutes?", currentPrice: "$94,850" },
  { id: 2, question: "Will ETH be above $3,300 in 15 minutes?", currentPrice: "$3,285" },
  { id: 3, question: "Will XRP be above $2.50 in 15 minutes?", currentPrice: "$2.48" },
];

export default function PredictionCombat() {
  const [screen, setScreen] = useState<GameScreen>('lobby');
  const [round, setRound] = useState(1);
  const [currentEvent] = useState(mockEvents[0]);
  
  const [player1, setPlayer1] = useState<Player>({
    id: 'p1',
    name: 'You',
    health: 100,
    prediction: null,
    confidence: 50,
  });
  
  const [player2] = useState<Player>({
    id: 'p2',
    name: 'Opponent',
    health: 100,
    prediction: null,
    confidence: 50,
  });

  const handlePrediction = (choice: 'YES' | 'NO') => {
    setPlayer1({ ...player1, prediction: choice });
  };

  const handleConfidence = (value: number) => {
    setPlayer1({ ...player1, confidence: value });
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-gradient-to-br from-purple-900 via-black to-red-900 text-white">
      {/* Animated background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(120,0,255,0.1),transparent_50%)] animate-pulse" />
      
      <main className="relative z-10 h-full flex flex-col">
        {screen === 'lobby' && (
          <div className="flex-1 flex flex-col items-center justify-center px-6">
            <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-red-400 bg-clip-text text-transparent">
              PREDICTION COMBAT
            </h1>
            <p className="text-xl text-gray-300 mb-12">Predict. Attack. Dominate.</p>
            
            <button
              onClick={() => setScreen('duel')}
              className="px-12 py-4 bg-gradient-to-r from-purple-600 to-red-600 rounded-lg text-2xl font-bold hover:scale-105 transition-transform shadow-2xl"
            >
              FIND OPPONENT
            </button>
            
            <div className="mt-16 text-center text-gray-400">
              <p className="text-sm">How it works:</p>
              <p className="text-xs mt-2">Make predictions on crypto prices • Higher confidence = More damage</p>
              <p className="text-xs">Win 3 rounds to claim victory</p>
            </div>
          </div>
        )}

        {screen === 'duel' && (
          <div className="flex-1 flex flex-col p-6">
            {/* Health bars */}
            <div className="flex justify-between items-center mb-8">
              <div className="flex-1 max-w-md">
                <div className="flex justify-between mb-2">
                  <span className="font-bold text-purple-400">{player1.name}</span>
                  <span className="text-sm">{player1.health} HP</span>
                </div>
                <div className="h-6 bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-500 to-purple-600 transition-all duration-500"
                    style={{ width: `${player1.health}%` }}
                  />
                </div>
              </div>
              
              <div className="mx-8 text-2xl font-bold text-yellow-400">
                ROUND {round}/5
              </div>
              
              <div className="flex-1 max-w-md">
                <div className="flex justify-between mb-2">
                  <span className="text-sm">{player2.health} HP</span>
                  <span className="font-bold text-red-400">{player2.name}</span>
                </div>
                <div className="h-6 bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-red-500 to-red-600 transition-all duration-500 ml-auto"
                    style={{ width: `${player2.health}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Prediction event */}
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="bg-black/50 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-8 max-w-2xl w-full">
                <div className="text-center mb-6">
                  <div className="text-sm text-gray-400 mb-2">PREDICTION EVENT</div>
                  <h2 className="text-3xl font-bold mb-4">{currentEvent.question}</h2>
                  <div className="text-xl text-yellow-400">Current: {currentEvent.currentPrice}</div>
                </div>

                {/* Prediction buttons */}
                <div className="flex gap-4 mb-6">
                  <button
                    onClick={() => handlePrediction('YES')}
                    className={`flex-1 py-6 rounded-xl text-2xl font-bold transition-all ${
                      player1.prediction === 'YES'
                        ? 'bg-green-600 scale-105 shadow-2xl shadow-green-500/50'
                        : 'bg-green-600/30 hover:bg-green-600/50'
                    }`}
                  >
                    YES ✓
                  </button>
                  <button
                    onClick={() => handlePrediction('NO')}
                    className={`flex-1 py-6 rounded-xl text-2xl font-bold transition-all ${
                      player1.prediction === 'NO'
                        ? 'bg-red-600 scale-105 shadow-2xl shadow-red-500/50'
                        : 'bg-red-600/30 hover:bg-red-600/50'
                    }`}
                  >
                    NO ✗
                  </button>
                </div>

                {/* Confidence slider */}
                <div className="mb-6">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-gray-400">CONFIDENCE (Attack Power)</span>
                    <span className="text-sm font-bold text-yellow-400">{player1.confidence}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={player1.confidence}
                    onChange={(e) => handleConfidence(Number(e.target.value))}
                    className="w-full h-3 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Safe</span>
                    <span>Risky</span>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  disabled={!player1.prediction}
                  className={`w-full py-4 rounded-xl text-xl font-bold transition-all ${
                    player1.prediction
                      ? 'bg-gradient-to-r from-purple-600 to-red-600 hover:scale-105 shadow-xl'
                      : 'bg-gray-700 cursor-not-allowed opacity-50'
                  }`}
                >
                  {player1.prediction ? 'LOCK IN PREDICTION' : 'SELECT YES OR NO'}
                </button>
              </div>

              <div className="mt-6 text-center text-sm text-gray-400">
                <p>⚔️ Higher confidence = More damage if correct</p>
                <p>💀 Wrong prediction = Take damage based on confidence</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

