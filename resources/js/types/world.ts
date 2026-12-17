/**
 * Props of the world pages (Lore, Seasons, Missions, Achievements), as shaped by
 * app/Services/Game/WorldContent.php. `progress` / `owned` are null for guests.
 */

export type LoreChapter = {
    id: string;
    numeral: string;
    title: string;
    sprite: string | null;
    paragraphs: string[];
};

export type FieldGuide = {
    title: string;
    intro: string;
    /** Two short lines per enemy kind (keys of ENEMIES in game/defs.ts). */
    notes: Record<string, string>;
};

export type Lore = {
    title: string;
    intro: string;
    chapters: LoreChapter[];
    figures?: { after: string; src: string; alt: string; caption: string }[];
    field_guide?: FieldGuide;
};

export type MissionReward = { coins?: number; season_points?: number };

export type Mission = {
    key: string;
    title: string;
    description: string | null;
    target: number;
    reward: MissionReward;
    progress: null | { value: number; done: boolean };
    locked: boolean;
};

export type Missions = {
    resets: { daily_at: string; weekly_at: string };
    daily: Mission[];
    weekly: Mission[];
    career: Mission[];
};

export type RankKey = 'bronze' | 'silver' | 'gold' | 'diamond';

export type Achievement = {
    key: string;
    group: string;
    title: string;
    description: string;
    silver_title: string;
    badge: string | null;
    tiers: { rank: RankKey; target: number; reward_label: string }[];
    progress: null | {
        value: number;
        rank: RankKey | null;
        next_target: number | null;
    };
};

export type Honour = {
    key: string;
    title: string;
    description: string;
    condition_label: string;
    color: string;
    accent: string;
    trail: string;
    owned: boolean | null;
    /** Picture path when the art exists, null when it does not; undefined = try the usual path. */
    image?: string | null;
};

export type Achievements = {
    ranks: Record<RankKey, string>;
    groups: string[];
    list: Achievement[];
    honours: Honour[];
};

export type SeasonReward = {
    coins?: number;
    title?: string;
    trail?: string;
    lives?: number;
    skin?: string;
};

export type Season = {
    key: string;
    name: string;
    ends: string;
    theme: string;
    image: string | null;
    carries_over: string;
    track: {
        step: number;
        points: number;
        reward: SeasonReward;
        reward_label: string;
    }[];
    next: { name: string; status: string; text: string }[];
    progress: null | { points: number; step: number; claimed_steps: number[] };
};
