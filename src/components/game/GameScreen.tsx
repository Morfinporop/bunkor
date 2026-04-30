import { useState, useEffect } from 'react';
import { useGame } from '../../GameContext';
import { PlayerCards } from '../../types';
import { TimerIcon } from '../Icons';

const CARD_ORDER = ['profession', 'health', 'hobby', 'luggage', 'phobia', 'skill', 'biology', 'extra'] as const;

const CARD_LABELS: Record<string, string> = {
  profession: 'Профессия',
  health: 'Здоровье',
  hobby: 'Хобби',
  luggage: 'Багаж',
  phobia: 'Фобия',
  skill: 'Навык',
  biology: 'Биология',
  extra: 'Доп. факт'
};

function FloatingTimer({ timerEndAt }: { timerEndAt: number | null; timerDuration: number | null }) {
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (!timerEndAt) { 
      setTimeLeft(0); 
      return; 
    }
    
    const update = () => {
      const left = Math.max(0, Math.ceil((timerEndAt - Date.now()) / 1000));
      setTimeLeft(left);
    };
    
    update();
    const id = setInterval(update, 100);
    return () => clearInterval(id);
  }, [timerEndAt]);

  if (!timerEndAt) return null;

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const isUrgent = timeLeft <= 10;

  return (
    <div style={{ 
      position: 'fixed', 
      bottom: '20px', 
      right: '20px', 
      zIndex: 100,
      background: 'rgba(0,0,0,0.9)',
      backdropFilter: 'blur(10px)',
      padding: '12px 24px',
      borderRadius: '12px',
      border: `2px solid ${isUrgent ? '#e74c3c' : 'rgba(212,175,55,0.5)'}`,
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    }}>
      <TimerIcon style={{ width: '20px', height: '20px', color: isUrgent ? '#e74c3c' : '#d4af37' }} />
      <div style={{ 
        fontSize: '28px', 
        fontWeight: 900, 
        color: isUrgent ? '#e74c3c' : '#d4af37',
        fontFamily: 'monospace',
        letterSpacing: '0.05em'
      }}>
        {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
      </div>
    </div>
  );
}

function HostPanel() {
  const { room, startTimer, stopTimer, startVoting, setPhase, restartGame, reassignCards, endVoting } = useGame();
  const [customTimer, setCustomTimer] = useState(60);
  const [selectedPlayer, setSelectedPlayer] = useState('');
  const [selectedCard, setSelectedCard] = useState('');

  if (!room) return null;

  const handleChangeCard = () => {
    if (!selectedPlayer || !selectedCard) {
      alert('Выберите игрока и характеристику');
      return;
    }
    reassignCards(selectedPlayer);
    alert('Характеристики обновлены');
  };

  const handleEndGame = () => {
    if (confirm('Завершить игру и вернуться в лобби?')) {
      setPhase('results');
    }
  };

  return (
    <div style={{ marginBottom: '24px' }}>
      <div className="glass" style={{ padding: '24px', borderRadius: '16px', border: '2px solid rgba(212,175,55,0.3)' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px', color: '#d4af37' }}>
          ПАНЕЛЬ ВЕДУЩЕГО
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          {/* Timer */}
          <div>
            <div style={{ fontSize: '12px', color: '#aaa', marginBottom: '8px' }}>Таймер:</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '8px' }}>
              {[15, 30, 60, 120].map(t => (
                <button
                  key={t}
                  onClick={() => setCustomTimer(t)}
                  className={customTimer === t ? 'card-gold' : 'card'}
                  style={{ padding: '8px 0', fontSize: '11px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}
                >
                  {t}s
                </button>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
              <button onClick={() => startTimer(customTimer)} className="btn btn-accent" style={{ padding: '8px', fontSize: '12px' }}>
                Старт
              </button>
              <button onClick={stopTimer} className="btn btn-primary" style={{ padding: '8px', fontSize: '12px' }}>
                Стоп
              </button>
            </div>
          </div>

          {/* Change Card */}
          <div>
            <div style={{ fontSize: '12px', color: '#aaa', marginBottom: '8px' }}>Сменить характеристику:</div>
            <select value={selectedPlayer} onChange={e => setSelectedPlayer(e.target.value)} className="input" style={{ marginBottom: '6px', padding: '8px', fontSize: '12px' }}>
              <option value="">Выбрать игрока</option>
              {room.players.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <button onClick={handleChangeCard} className="btn btn-primary" style={{ width: '100%', padding: '8px', fontSize: '12px' }}>
              Обновить карты
            </button>
          </div>

          {/* Actions */}
          <div style={{ gridColumn: '1 / -1' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              <button onClick={() => setPhase('game')} className="btn btn-primary" style={{ padding: '10px', fontSize: '13px' }}>
                Игра
              </button>
              <button onClick={() => startVoting()} className="btn btn-accent" style={{ padding: '10px', fontSize: '13px' }}>
                Голосование
              </button>
              <button onClick={handleEndGame} className="btn btn-primary" style={{ padding: '10px', fontSize: '13px' }}>
                Завершить
              </button>
            </div>
            <button onClick={restartGame} className="btn btn-primary" style={{ width: '100%', marginTop: '8px', padding: '10px', fontSize: '13px' }}>
              Перезапустить игру
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function GameScreen() {
  const { room, isHost, myPlayerId, playerRevealCard } = useGame();

  if (!room) return null;

  const myPlayer = room.players.find(p => p.id === myPlayerId);
  const allPlayers = room.players;

  return (
    <div>
      <FloatingTimer timerEndAt={room.timerEndAt} timerDuration={room.timerDuration} />
      
      {isHost && <HostPanel />}

      {/* Stats */}
      <div className="glass" style={{ 
        padding: '20px', 
        borderRadius: '12px', 
        marginBottom: '24px',
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '12px', color: '#888', marginBottom: '4px' }}>Выживших</div>
          <div style={{ fontSize: '28px', fontWeight: 900, color: '#fff' }}>
            {room.players.filter(p => !p.isEliminated).length}
          </div>
        </div>
        <div style={{ width: '1px', height: '40px', background: 'rgba(255,255,255,0.1)' }}></div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '12px', color: '#888', marginBottom: '4px' }}>Мест в бункере</div>
          <div style={{ fontSize: '28px', fontWeight: 900, color: '#d4af37' }}>
            {room.settings.bunkerCapacity}
          </div>
        </div>
      </div>

      {/* MY CARDS TABLE - ВСЕГДА ПОКАЗЫВАЕМ ЗНАЧЕНИЯ */}
      {myPlayer && myPlayer.cards && (
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '16px', color: '#d4af37' }}>
            МОИ ХАРАКТЕРИСТИКИ
          </h2>
          <div className="glass" style={{ borderRadius: '12px', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'rgba(212,175,55,0.1)', borderBottom: '1px solid rgba(212,175,55,0.3)' }}>
                  <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 700, color: '#d4af37', width: '25%' }}>
                    ХАРАКТЕРИСТИКА
                  </th>
                  <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 700, color: '#d4af37', width: '50%' }}>
                    ЗНАЧЕНИЕ
                  </th>
                  <th style={{ padding: '16px', textAlign: 'center', fontSize: '13px', fontWeight: 700, color: '#d4af37', width: '25%' }}>
                    ДЕЙСТВИЕ
                  </th>
                </tr>
              </thead>
              <tbody>
                {CARD_ORDER.map((cardKey, idx) => {
                  const card = (myPlayer.cards as PlayerCards)[cardKey];
                  return (
                    <tr key={cardKey} style={{ borderBottom: idx < CARD_ORDER.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                      <td style={{ padding: '16px', fontSize: '14px', color: '#aaa' }}>
                        {CARD_LABELS[cardKey]}
                      </td>
                      <td style={{ padding: '16px', fontSize: '15px', color: '#fff', fontWeight: 500 }}>
                        {card.value}
                      </td>
                      <td style={{ padding: '16px', textAlign: 'center' }}>
                        {card.revealed ? (
                          <span style={{ fontSize: '13px', color: '#2ecc71', fontWeight: 600 }}>✓ Раскрыто</span>
                        ) : (
                          <button 
                            onClick={() => playerRevealCard(cardKey)}
                            className="btn btn-accent"
                            style={{ padding: '8px 16px', fontSize: '13px' }}
                          >
                            Раскрыть
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ALL PLAYERS TABLE */}
      <div>
        <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '16px', color: '#fff' }}>
          ВСЕ ИГРОКИ ({allPlayers.length})
        </h2>
        <div className="glass" style={{ borderRadius: '12px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 700, color: '#aaa', width: '15%' }}>
                  ИМЯ
                </th>
                {CARD_ORDER.map(cardKey => (
                  <th key={cardKey} style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: '#888', width: '10.5%' }}>
                    {CARD_LABELS[cardKey]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allPlayers.map((player, idx) => {
                if (!player.cards) return null;
                const isMe = player.id === myPlayerId;
                return (
                  <tr key={player.id} style={{ 
                    borderBottom: idx < allPlayers.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                    opacity: player.isEliminated ? 0.5 : 1,
                    background: isMe ? 'rgba(212,175,55,0.08)' : 'transparent'
                  }}>
                    <td style={{ padding: '16px', fontSize: '15px', color: isMe ? '#d4af37' : '#fff', fontWeight: 600 }}>
                      {player.name}
                      {isMe && <span style={{ fontSize: '12px', marginLeft: '8px' }}>(ВЫ)</span>}
                      {player.isEliminated && <span style={{ fontSize: '12px', color: '#e74c3c', marginLeft: '8px' }}>(✗)</span>}
                    </td>
                    {CARD_ORDER.map(cardKey => {
                      const card = (player.cards as PlayerCards)[cardKey];
                      return (
                        <td key={cardKey} style={{ padding: '16px', fontSize: '14px', color: card.revealed ? '#fff' : '#555' }}>
                          {card.revealed && card.value ? card.value : '???'}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
