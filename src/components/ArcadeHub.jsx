import React, { useState } from 'react';
import { Mic, Headphones, BookOpen, Trophy, Compass, CheckCircle2 } from 'lucide-react';
import LeoBuddy from './LeoBuddy';
import { playTap } from '../utils/soundEffects';
import { loadCompletedSet, markCompletedId } from '../utils/seenTracker';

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
];

const READ_SPELL_GAMES = [
  { id: 'phonics', emoji: '🔤', title: 'Phonics Lab', desc: 'Snap Lego letter bricks to build 450+ words', color: 'border-amber-300 hover:border-amber-500 bg-amber-50/70' },
  { id: 'rhymes', emoji: '🎵', title: 'Rhyming Pairs', desc: 'Draw lines to match rhyming words', color: 'border-purple-300 hover:border-purple-500 bg-purple-50/70' },
  { id: 'silly_sentences', emoji: '🤪', title: 'Silly Sentences', desc: 'Mix Who, Action & Where into funny sentences', color: 'border-lime-300 hover:border-lime-500 bg-lime-50/70' },
  { id: 'questions', emoji: '❓', title: 'Question Quiz', desc: 'Fast visual Q&A challenges', color: 'border-cyan-300 hover:border-cyan-500 bg-cyan-50/70' },
];

const EXPLORE_GAMES = [
  { id: 'differences', emoji: '🔍', title: 'Spot 7 Differences', desc: 'Find 7 real changes in pictures', color: 'border-emerald-300 hover:border-emerald-500 bg-emerald-50/70' },
  { id: 'memory', emoji: '🃏', title: 'Sound Memory', desc: 'Flip & match English sound pairs', color: 'border-indigo-300 hover:border-indigo-500 bg-indigo-50/70' },
  { id: 'arena', emoji: '🎯', title: '16-Level Word Arena', desc: 'Master all 16 core vocabulary levels', color: 'border-orange-300 hover:border-orange-500 bg-orange-50/70' },
];

function ArcadeCard({ game, isPlayed, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(game.id)}
      className={`relative rounded-3xl border-3 ${game.color} p-4 text-left shadow-xs hover:shadow-md hover:-translate-y-0.5 transition cursor-pointer flex items-center gap-3.5`}
    >
      <div className="w-14 h-14 rounded-2xl bg-white border-2 border-slate-200 flex items-center justify-center text-3xl flex-shrink-0 shadow-2xs">
        {game.emoji}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="font-display font-black text-base sm:text-lg text-slate-900 leading-tight">
            {game.title}
          </div>
          {isPlayed && (
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-black flex-shrink-0">
              <CheckCircle2 className="w-3 h-3" />
              <span>Played</span>
            </span>
          )}
        </div>
        <div className="text-xs font-bold text-slate-600 mt-0.5">{game.desc}</div>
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

  const handleOpenGame = (gameId) => {
    playTap(isMuted);
    setPlayedIds((prev) => markCompletedId(PLAYED_ARCADE_KEY, prev, gameId));
    onSelectGame(gameId);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-5 sm:py-6 space-y-6 flex-1 island-pop-in">
      {/* Arcade Banner */}
      <div className="rounded-3xl bg-white border-3 border-rose-200 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <LeoBuddy
          mood="excited"
          size="md"
          costume={leoCostume}
          speechBubble={`Welcome to Arcade Pier, ${childName}! Pick a skill shelf and win stars!`}
          isMuted={isMuted}
        />
        <div className="flex items-center gap-2 self-start sm:self-center flex-wrap">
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
            ⭐ {stars} Total Stars
          </span>
        </div>
      </div>

      {/* Shelf 1: Speak & Review */}
      <section className="space-y-3">
        <h2 className="font-display font-black text-lg sm:text-xl text-slate-900 flex items-center gap-2 px-1">
          <Mic className="w-5 h-5 text-purple-600" />
          <span>Speak &amp; Review</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              className={`rounded-3xl bg-gradient-to-br ${item.cardClass} border-b-4 p-5 text-left shadow-md hover:-translate-y-0.5 transition cursor-pointer flex items-center gap-4`}
            >
              <span className="text-4xl sm:text-5xl flex-shrink-0">{item.emoji}</span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap mb-1">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-white/25 text-[11px] font-black uppercase tracking-wide">
                    {item.badge}
                  </span>
                  {item.id === 'smart_review' && dueReviewCount > 0 && (
                    <span className="inline-block px-2 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[10px] font-black">
                      {dueReviewCount} due
                    </span>
                  )}
                </div>
                <div className="font-display font-black text-lg leading-tight">{item.title}</div>
                <div className="text-xs font-bold opacity-90 mt-0.5">{item.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Shelf 2: Listen & Understand */}
      <section className="space-y-3">
        <h2 className="font-display font-black text-lg sm:text-xl text-slate-900 flex items-center gap-2 px-1">
          <Headphones className="w-5 h-5 text-rose-500" />
          <span>Listen &amp; Understand</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {LISTEN_GAMES.map((game) => (
            <ArcadeCard
              key={game.id}
              game={game}
              isPlayed={playedIds.has(game.id)}
              onOpen={handleOpenGame}
            />
          ))}
        </div>
      </section>

      {/* Shelf 3: Read, Spell & Build */}
      <section className="space-y-3">
        <h2 className="font-display font-black text-lg sm:text-xl text-slate-900 flex items-center gap-2 px-1">
          <BookOpen className="w-5 h-5 text-amber-600" />
          <span>Read, Spell &amp; Build</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {READ_SPELL_GAMES.map((game) => (
            <ArcadeCard
              key={game.id}
              game={game}
              isPlayed={playedIds.has(game.id)}
              onOpen={handleOpenGame}
            />
          ))}
        </div>
      </section>

      {/* Shelf 4: Explore, Arena & Trophies */}
      <section className="space-y-3 pb-2">
        <h2 className="font-display font-black text-lg sm:text-xl text-slate-900 flex items-center gap-2 px-1">
          <Trophy className="w-5 h-5 text-amber-500" />
          <span>Explore, Arena &amp; Trophies</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {EXPLORE_GAMES.map((game) => (
            <ArcadeCard
              key={game.id}
              game={game}
              isPlayed={playedIds.has(game.id)}
              onOpen={handleOpenGame}
            />
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <button
            type="button"
            onClick={() => handleOpenGame('collection')}
            className="rounded-3xl bg-gradient-to-r from-amber-100 to-yellow-100 hover:from-amber-200 hover:to-yellow-200 border-3 border-amber-300 p-5 text-left shadow-sm flex items-center gap-4 cursor-pointer transition"
          >
            <div className="w-14 h-14 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center text-3xl flex-shrink-0 shadow-xs">
              🏆
            </div>
            <div>
              <div className="font-display font-black text-lg text-slate-900">Hero Cards &amp; Lego Builder</div>
              <div className="text-xs sm:text-sm font-bold text-slate-600">
                Spend your Lego bricks &amp; evolve hero badges!
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleOpenGame('discovery')}
            className="rounded-3xl bg-gradient-to-r from-sky-100 to-indigo-100 hover:from-sky-200 hover:to-indigo-200 border-3 border-sky-300 p-5 text-left shadow-sm flex items-center gap-4 cursor-pointer transition"
          >
            <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
              <Compass className="w-7 h-7" />
            </div>
            <div>
              <div className="font-display font-black text-lg text-slate-900">10-Stage Level Check</div>
              <div className="text-xs sm:text-sm font-bold text-slate-600">
                Test your English superpowers across 10 stages
              </div>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
}
