'use client';

import { useState, useEffect } from 'react';

type GameScreen = 'lobby' | 'duel' | 'result';
type GamePhase = 'predicting' | 'locked' | 'resolving' | 'roundEnd';
type Player = {
  id: string;
  name: string;
  health: number;
  prediction: 'YES' | 'NO' | null;
  confidence: number;
  locked: boolean;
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
  const [currentEvent, setCurrentEvent] = useState(mockEvents[0]);
  const [gamePhase, setGamePhase] = useState<GamePhase>('predicting');
  const [roundResult, setRoundResult] = useState<string>('');
  
  const [player1, setPlayer1] = useState<Player>({
    id: 'p1',
    name: 'You',
    health: 100,
    prediction: null,
    confidence: 50,
    locked: false,
  });
  
  const [player2, setPlayer2] = useState<Player>({
    id: 'p2',
    name: 'Opponent',
    health: 100,
    prediction: null,
    confidence: 50,
    locked: false,
  });

  // Simulate opponent AI making predictions
  useEffect(() => {
    if (gamePhase === 'predicting' && screen === 'duel' && !player2.locked) {
      const timer = setTimeout(() => {
        const opponentChoice = Math.random() > 0.5 ? 'YES' : 'NO';
        const opponentConfidence = Math.floor(Math.random() * 60) + 40; // 40-100
        setPlayer2({
          ...player2,
          prediction: opponentChoice,
          confidence: opponentConfidence,
          locked: true,
        });
      }, Math.random() * 3000 + 2000); // 2-5 seconds
      return () => clearTimeout(timer);
    }
  }, [gamePhase, screen, player2]);

  // Auto-resolve when both players locked
  useEffect(() => {
    if (player1.locked && player2.locked && gamePhase === 'locked') {
      const timer = setTimeout(() => {
        resolveRound();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [player1.locked, player2.locked, gamePhase]);

  const handlePrediction = (choice: 'YES' | 'NO') => {
    if (!player1.locked) {
      setPlayer1({ ...player1, prediction: choice });
    }
  };

  const handleConfidence = (value: number) => {
    if (!player1.locked) {
      setPlayer1({ ...player1, confidence: value });
    }
  };

  const lockInPrediction = () => {
    if (player1.prediction && !player1.locked) {
      setPlayer1({ ...player1, locked: true });
      setGamePhase('locked');
    }
  };

  const resolveRound = () => {
    setGamePhase('resolving');
    
    // Simulate prediction outcome (50/50 for now)
    const actualOutcome = Math.random() > 0.5 ? 'YES' : 'NO';
    
    const p1Correct = player1.prediction === actualOutcome;
    const p2Correct = player2.prediction === actualOutcome;
    
    let newP1Health = player1.health;
    let newP2Health = player2.health;
    let result = '';
    
    if (p1Correct && !p2Correct) {
      // Player 1 wins - damage opponent based on confidence
      const damage = Math.floor(player1.confidence / 5); // 10-20 damage
      newP2Health = Math.max(0, player2.health - damage);
      result = `🎯 You predicted correctly! Dealt ${damage} damage!`;
    } else if (!p1Correct && p2Correct) {
      // Player 2 wins
      const damage = Math.floor(player2.confidence / 5);
      newP1Health = Math.max(0, player1.health - damage);
      result = `💥 Opponent predicted correctly! Took ${damage} damage!`;
    } else if (p1Correct && p2Correct) {
      // Both correct - higher confidence wins
      if (player1.confidence > player2.confidence) {
        const damage = Math.floor((player1.confidence - player2.confidence) / 10);
        newP2Health = Math.max(0, player2.health - damage);
        result = `⚔️ Both correct! Your higher confidence dealt ${damage} damage!`;
      } else if (player2.confidence > player1.confidence) {
        const damage = Math.floor((player2.confidence - player1.confidence) / 10);
        newP1Health = Math.max(0, player1.health - damage);
        result = `⚔️ Both correct! Opponent's higher confidence dealt ${damage} damage!`;
      } else {
        result = `🤝 Perfect tie! No damage dealt.`;
      }
    } else {
      // Both wrong - both take damage
      const p1Damage = Math.floor(player1.confidence / 10);
      const p2Damage = Math.floor(player2.confidence / 10);
      newP1Health = Math.max(0, player1.health - p1Damage);
      newP2Health = Math.max(0, player2.health - p2Damage);
      result = `💀 Both wrong! You took ${p1Damage} damage, opponent took ${p2Damage} damage!`;
    }
    
    setRoundResult(result);
    setPlayer1({ ...player1, health: newP1Health });
    setPlayer2({ ...player2, health: newP2Health });
    
    setTimeout(() => {
      setGamePhase('roundEnd');
      
      // Check for game over
      if (newP1Health <= 0 || newP2Health <= 0) {
        setTimeout(() => setScreen('result'), 2000);
      }
    }, 2000);
  };

  const nextRound = () => {
    if (player1.health > 0 && player2.health > 0 && round < 5) {
      setRound(round + 1);
      setCurrentEvent(mockEvents[round % mockEvents.length]);
      setPlayer1({ ...player1, prediction: null, confidence: 50, locked: false });
      setPlayer2({ ...player2, prediction: null, confidence: 50, locked: false });
      setGamePhase('predicting');
      setRoundResult('');
    } else {
      setScreen('result');
    }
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
                  disabled={!player1.prediction || player1.locked}
                  onClick={lockInPrediction}
                  className={`w-full py-4 rounded-xl text-xl font-bold transition-all ${
                    player1.prediction && !player1.locked
                      ? 'bg-gradient-to-r from-purple-600 to-red-600 hover:scale-105 shadow-xl'
                      : 'bg-gray-700 cursor-not-allowed opacity-50'
                  }`}
                >
                  {player1.locked ? '⏳ WAITING FOR OPPONENT...' : player1.prediction ? 'LOCK IN PREDICTION' : 'SELECT YES OR NO'}
                </button>

                {/* Round result */}
                {(gamePhase === 'resolving' || gamePhase === 'roundEnd') && (
                  <div className="mt-6 p-4 bg-black/70 rounded-xl border border-yellow-500/50 animate-pulse">
                    <p className="text-center text-lg font-bold text-yellow-400">{roundResult}</p>
                  </div>
                )}

                {gamePhase === 'roundEnd' && player1.health > 0 && player2.health > 0 && round < 5 && (
                  <button
                    onClick={nextRound}
                    className="mt-4 w-full py-4 bg-gradient-to-r from-green-600 to-blue-600 rounded-xl text-xl font-bold hover:scale-105 transition-all"
                  >
                    NEXT ROUND →
                  </button>
                )}
              </div>

              <div className="mt-6 text-center text-sm text-gray-400">
                <p>⚔️ Higher confidence = More damage if correct</p>
                <p>💀 Wrong prediction = Take damage based on confidence</p>
                {player2.locked && !player1.locked && <p className="text-yellow-400 mt-2">⚡ Opponent has locked in!</p>}
              </div>
            </div>
          </div>
        )}

        {screen === 'result' && (
          <div className="flex-1 flex flex-col items-center justify-center px-6">
            <div className="text-center">
              {player1.health > player2.health ? (
                <>
                  <h1 className="text-7xl font-bold mb-4 bg-gradient-to-r from-yellow-400 to-green-400 bg-clip-text text-transparent animate-pulse">
                    VICTORY!
                  </h1>
                  <p className="text-2xl text-gray-300 mb-8">You dominated the arena! 🏆</p>
                </>
              ) : (
                <>
                  <h1 className="text-7xl font-bold mb-4 bg-gradient-to-r from-red-400 to-gray-400 bg-clip-text text-transparent">
                    DEFEAT
                  </h1>
                  <p className="text-2xl text-gray-300 mb-8">Better luck next time... 💀</p>
                </>
              )}
              
              <div className="flex gap-8 justify-center mb-12">
                <div className="text-center">
                  <p className="text-sm text-gray-400">Your HP</p>
                  <p className="text-4xl font-bold text-purple-400">{player1.health}</p>
                </div>
                <div className="text-6xl text-gray-600">VS</div>
                <div className="text-center">
                  <p className="text-sm text-gray-400">Opponent HP</p>
                  <p className="text-4xl font-bold text-red-400">{player2.health}</p>
                </div>
              </div>

              <button
                onClick={() => {
                  setScreen('lobby');
                  setRound(1);
                  setPlayer1({ id: 'p1', name: 'You', health: 100, prediction: null, confidence: 50, locked: false });
                  setPlayer2({ id: 'p2', name: 'Opponent', health: 100, prediction: null, confidence: 50, locked: false });
                  setGamePhase('predicting');
                  setRoundResult('');
                }}
                className="px-12 py-4 bg-gradient-to-r from-purple-600 to-red-600 rounded-lg text-2xl font-bold hover:scale-105 transition-transform shadow-2xl"
              >
                PLAY AGAIN
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}



