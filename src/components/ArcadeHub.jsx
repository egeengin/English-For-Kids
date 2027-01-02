import React, { useState, useMemo } from 'react';
import { Mic, Headphones, BookOpen, Compass, CheckCircle2, Play } from 'lucide-react';
import LeoBuddy from './LeoBuddy';
import { playTap } from '../utils/soundEffects';
import { loadCompletedSet, markCompletedId } from '../utils/seenTracker';
import { loadAllGameProgress } from '../utils/arcadeProgress';

const PLAYED_ARCADE_KEY = 'lego_played_arcade_v1';

const SPEAK_GAMES = [
  {
    id: 'walkie_talkie',
    emoji: '📻',
    title: 'Talk to Leo',
    desc: 'Chat live with Leo on your walkie-talkie',
    badge: 'Live Chat',
    cardClass: 'from-amber-400 to-orange-400 text-slate-950 border-amber-600',
  },
  {
    id: 'smart_review',
    emoji: '🔁',
    title: "Today's 8 Words",
    desc: 'Listen, speak & recall tricky words with Leo',
    badge: 'Smart Review',
    cardClass: 'from-emerald-500 to-teal-600 text-white border-emerald-800',
  },
  {
    id: 'quick_speak',
    emoji: '🎤',
    title: 'Quick Speak',
    desc: 'Listen, record your voice & speak from memory',
    badge: 'Voice Studio',
    cardClass: 'from-purple-500 to-indigo-600 text-white border-purple-800',
  },
];

const LISTEN_GAMES = [
  { id: 'balloons', emoji: '🎈', title: 'Balloon Pop', desc: 'Listen & pop the right balloon', color: 'border-rose-300 hover:border-rose-500 bg-rose-50/70' },
  { id: 'sound_pairs', emoji: '👂', title: 'Sound Detective', desc: 'Spot tricky sounds like Ship vs Sheep', color: 'border-sky-300 hover:border-sky-500 bg-sky-50/70' },
  { id: 'listen_color', emoji: '🎨', title: 'Listen & Color', desc: 'Color fun drawings step by step', color: 'border-pink-300 hover:border-pink-500 bg-pink-50/70' },
  { id: 'put_it', emoji: '📦', title: 'Put It There!', desc: 'In, on, under & behind room game', color: 'border-teal-300 hover:border-teal-500 bg-teal-50/70' },
  { id: 'tiger_prep', emoji: '🐯', title: 'Tiger Prepositions', desc: 'Move the tiger, write & say where it is!', color: 'border-orange-300 hover:border-orange-500 bg-orange-50/80', isUpdated: true },
];

const READ_SPELL_GAMES = [
  { id: 'phonics', emoji: '🔤', title: 'Phonics Lab', desc: 'Snap Lego letter bricks to build 450+ words', color: 'border-amber-300 hover:border-amber-500 bg-amber-50/70' },
  { id: 'rhymes', emoji: '🎵', title: 'Rhyming Pairs', desc: 'Draw lines to match rhyming words', color: 'border-purple-300 hover:border-purple-500 bg-purple-50/70' },
  { id: 'silly_sentences', emoji: '✍️', title: 'Real Sentences', desc: 'Build true English sentences step by step', color: 'border-emerald-300 hover:border-emerald-500 bg-emerald-50/70', isUpdated: true },
  { id: 'questions', emoji: '❓', title: 'Question Quiz', desc: 'Fast visual Q&A challenges', color: 'border-cyan-300 hover:border-cyan-500 bg-cyan-50/70' },
  { id: 'detective_5w', emoji: '🕵️', title: '5W Detective', desc: 'Pick Who, Where, When, What, Why & Whose!', color: 'border-indigo-300 hover:border-indigo-500 bg-indigo-50/80', isUpdated: true },
];

const EXPLORE_GAMES = [
  { id: 'differences', emoji: '🔍', title: 'Spot 7 Differences', desc: 'Find 7 real changes in pictures', color: 'border-emerald-300 hover:border-emerald-500 bg-emerald-50/70' },
  { id: 'memory', emoji: '🃏', title: 'Sound Memory', desc: 'Flip & match English sound pairs', color: 'border-indigo-300 hover:border-indigo-500 bg-indigo-50/70' },
  { id: 'collection', emoji: '🏆', title: 'Hero Cards & Lego', desc: 'Spend Lego bricks & evolve hero badges', color: 'border-amber-300 hover:border-amber-500 bg-amber-50/70' },
  { id: 'discovery', emoji: '🧭', title: '10-Stage Level Check', desc: 'Test your English across 10 stages', color: 'border-sky-300 hover:border-sky-500 bg-sky-50/70' },
];

const ALL_CARD_GAMES = [...SPEAK_GAMES, ...LISTEN_GAMES, ...READ_SPELL_GAMES, ...EXPLORE_GAMES];

const CATEGORY_TABS = [
  { id: 'all', label: 'All Games', emoji: '🎮' },
  { id: 'speak', label: 'Speak', emoji: '🎙️' },
  { id: 'listen', label: 'Listen', emoji: '👂' },
  { id: 'read', label: 'Read & Build', emoji: '📖' },
  { id: 'explore', label: 'Explore', emoji: '🧭' },
];

function getProgressLabel(gameId, progressMap) {
  if (gameId === 'differences') {
    const done = loadCompletedSet('lego_completed_scenes_v1').size;
    if (done > 0) return `${done}/8 Scenes`;
  }
  const entry = progressMap[gameId];
  if (entry && entry.total > 0 && entry.current > 0) {
    return `${entry.current}/${entry.total}`;
  }
  return null;
}

function ArcadeCard({ game, isPlayed, progressLabel, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(game.id)}
      className={`relative rounded-3xl border-3 ${game.color} p-4 text-left shadow-xs hover:shadow-md hover:-translate-y-0.5 transition cursor-pointer flex items-center gap-3.5`}
    >
      <div className="w-13 h-13 rounded-2xl bg-white border-2 border-slate-200 flex items-center justify-center text-3xl flex-shrink-0 shadow-2xs">
        {game.emoji}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="font-display font-black text-base text-slate-900 leading-tight truncate">
            {game.title}
          </div>
          {progressLabel ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 border border-sky-300 text-[10px] font-black flex-shrink-0">
              {progressLabel}
            </span>
          ) : !isPlayed || game.isUpdated ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[10px] font-black flex-shrink-0">
              ✨ NEW
            </span>
          ) : (
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-black flex-shrink-0">
              <CheckCircle2 className="w-3 h-3" />
              <span>Played</span>
            </span>
          )}
        </div>
        <div className="text-xs font-bold text-slate-600 mt-0.5 line-clamp-2">{game.desc}</div>
      </div>
    </button>
  );
}

export default function ArcadeHub({
  childName = 'Deniz',
  stars = 0,
  dueReviewCount = 0,
  leoCostume = 'cap',
  onSelectGame,
  onOpenWalkieTalkie,
  isMuted = false,
}) {
  const [playedIds, setPlayedIds] = useState(() => loadCompletedSet(PLAYED_ARCADE_KEY));
  const [activeCategory, setActiveCategory] = useState('all');
  const progressMap = useMemo(() => loadAllGameProgress(), []);

  const lastPlayedGame = useMemo(() => {
    const id = progressMap._lastPlayedId;
    if (!id) return null;
    return ALL_CARD_GAMES.find((g) => g.id === id) || null;
  }, [progressMap]);

  const handleOpenGame = (gameId) => {
    playTap(isMuted);
    setPlayedIds((prev) => markCompletedId(PLAYED_ARCADE_KEY, prev, gameId));
    onSelectGame(gameId);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-5 space-y-5 flex-1 island-pop-in">
      {/* Compact Arcade Banner */}
      <div className="rounded-3xl bg-white border-3 border-rose-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <LeoBuddy
          mood="excited"
          size="md"
          costume={leoCostume}
          speechBubble={`Pick a game, ${childName}! Your progress is saved automatically!`}
          isMuted={isMuted}
        />
        <div className="flex items-center gap-2 self-start sm:self-center flex-wrap">
          {lastPlayedGame && (
            <button
              type="button"
              onClick={() => handleOpenGame(lastPlayedGame.id)}
              className="px-3.5 py-2 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white border-b-3 border-sky-700 font-display font-black text-xs sm:text-sm cursor-pointer transition flex items-center gap-1.5 shadow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Continue: {lastPlayedGame.emoji} {lastPlayedGame.title}</span>
            </button>
          )}
          {dueReviewCount > 0 && (
            <button
              type="button"
              onClick={() => handleOpenGame('smart_review')}
              className="px-3.5 py-2 rounded-2xl bg-emerald-100 hover:bg-emerald-200 border-2 border-emerald-400 font-display font-black text-xs sm:text-sm text-emerald-950 cursor-pointer transition"
            >
              🔁 {dueReviewCount} Words Due
            </button>
          )}
          <span className="px-3.5 py-2 rounded-2xl bg-amber-100 border-2 border-amber-300 font-display font-black text-sm text-amber-900">
            ⭐ {stars} Stars
          </span>
        </div>
      </div>

      {/* Clean Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORY_TABS.map((tab) => {
          const active = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playTap(isMuted);
                setActiveCategory(tab.id);
              }}
              className={`px-4 py-2 rounded-2xl font-display font-black text-xs sm:text-sm whitespace-nowrap border-2 transition cursor-pointer flex items-center gap-1.5 ${
                active
                  ? 'bg-slate-900 text-white border-slate-950 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
            >
              <span>{tab.emoji}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Shelf 1: Speak & Review */}
      {(activeCategory === 'all' || activeCategory === 'speak') && (
        <section className="space-y-2.5">
          <h2 className="font-display font-black text-base sm:text-lg text-slate-900 flex items-center gap-2 px-1">
            <Mic className="w-4 h-4 text-purple-600" />
            <span>Speak &amp; Review</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {SPEAK_GAMES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playTap(isMuted);
                  if (item.id === 'walkie_talkie') {
                    onOpenWalkieTalkie();
                  } else {
                    handleOpenGame(item.id);
                  }
                }}
                className={`rounded-3xl bg-gradient-to-br ${item.cardClass} border-b-4 p-4 text-left shadow-sm hover:-translate-y-0.5 transition cursor-pointer flex items-center gap-3.5`}
              >
                <span className="text-4xl flex-shrink-0">{item.emoji}</span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-white/25 text-[10px] font-black uppercase tracking-wide">
                      {item.badge}
                    </span>
                    {item.id === 'smart_review' && dueReviewCount > 0 && (
                      <span className="inline-block px-2 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[10px] font-black">
                        {dueReviewCount} due
                      </span>
                    )}
                  </div>
                  <div className="font-display font-black text-base sm:text-lg leading-tight">{item.title}</div>
                  <div className="text-xs font-bold opacity-90 mt-0.5">{item.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Shelf 2: Listen & Understand */}
      {(activeCategory === 'all' || activeCategory === 'listen') && (
        <section className="space-y-2.5">
          <h2 className="font-display font-black text-base sm:text-lg text-slate-900 flex items-center gap-2 px-1">
            <Headphones className="w-4 h-4 text-rose-500" />
            <span>Listen &amp; Understand</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {LISTEN_GAMES.map((game) => (
              <ArcadeCard
                key={game.id}
                game={game}
                isPlayed={playedIds.has(game.id)}
                progressLabel={getProgressLabel(game.id, progressMap)}
                onOpen={handleOpenGame}
              />
            ))}
          </div>
        </section>
      )}

      {/* Shelf 3: Read, Spell & Build */}
      {(activeCategory === 'all' || activeCategory === 'read') && (
        <section className="space-y-2.5">
          <h2 className="font-display font-black text-base sm:text-lg text-slate-900 flex items-center gap-2 px-1">
            <BookOpen className="w-4 h-4 text-amber-600" />
            <span>Read, Spell &amp; Build</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {READ_SPELL_GAMES.map((game) => (
              <ArcadeCard
                key={game.id}
                game={game}
                isPlayed={playedIds.has(game.id)}
                progressLabel={getProgressLabel(game.id, progressMap)}
                onOpen={handleOpenGame}
              />
            ))}
          </div>
        </section>
      )}

      {/* Shelf 4: Explore & Rewards */}
      {(activeCategory === 'all' || activeCategory === 'explore') && (
        <section className="space-y-2.5 pb-2">
          <h2 className="font-display font-black text-base sm:text-lg text-slate-900 flex items-center gap-2 px-1">
            <Compass className="w-4 h-4 text-sky-600" />
            <span>Explore &amp; Rewards</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {EXPLORE_GAMES.map((game) => (
              <ArcadeCard
                key={game.id}
                game={game}
                isPlayed={playedIds.has(game.id)}
                progressLabel={getProgressLabel(game.id, progressMap)}
                onOpen={handleOpenGame}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
