export type SfxName =
  | 'flipper'
  | 'launch'
  | 'rail'
  | 'bumper'
  | 'sling'
  | 'target'
  | 'seal'
  | 'sigil'
  | 'rotor'
  | 'creatureSpawn'
  | 'creatureBanish'
  | 'creatureFlee'
  | 'bossStart'
  | 'bossHit'
  | 'bossDefeat'
  | 'bossEscape'
  | 'ramp'
  | 'kicker'
  | 'skillshot'
  | 'drain'
  | 'ballSave'
  | 'multiball'
  | 'bonusStart'
  | 'bonusEnd'
  | 'gameOver'
  | 'tiltWarning'
  | 'tilt'
  | 'nudge'
  | 'cache'
  | 'bankComplete'
  | 'ballLost'
  | 'extraBall'
  | 'menuMove'
  | 'menuConfirm'
  | 'menuBack';

export type MusicTrack = 'menu' | 'main' | 'intense' | 'boss' | 'bonus' | 'gameover' | 'none';

export type BannerTone = 'gold' | 'cyan' | 'violet' | 'crimson' | 'white';

export type BurstKind = 'sparks' | 'ring' | 'shards' | 'smoke';

export type GameEvent =
  | { type: 'sfx'; name: SfxName; intensity?: number }
  | { type: 'popup'; x: number; y: number; text: string; points?: number; color: string }
  | { type: 'banner'; title: string; subtitle?: string; tone: BannerTone }
  | { type: 'burst'; x: number; y: number; color: string; count: number; kind: BurstKind }
  | { type: 'shake'; amount: number }
  | { type: 'flash'; color: string; alpha: number }
  | { type: 'mode'; mode: 'main' | 'bonus' }
  | { type: 'ball-lost'; eob: number; ballsLeft: number }
  | { type: 'new-ball'; ballsLeft: number }
  | { type: 'extra-ball'; ballsLeft: number }
  | {
      type: 'game-over';
      score: number;
      cycle: number;
      bossDefeats: number;
    };
