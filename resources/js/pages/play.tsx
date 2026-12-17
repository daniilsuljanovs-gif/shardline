import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { gameApi } from '@/game/api';
import GameCanvas from '@/game/GameCanvas';
import Hangar from '@/game/Hangar';
import Leaderboard from '@/game/Leaderboard';
import type { Bot, Entry, RunEndResult, State } from '@/game/types';
import PageHead from '@/components/page-head';

/**
 * /play: hangar and the full game for signed-in players. Guests are sent to the login page;
 * only while game.guest_demo is on they get an unsaved guest run here.
 */
export default function Play({
    guest,
    state: initialState,
    bots,
    leaderboard: initialBoard,
}: {
    guest: boolean;
    state: State | null;
    bots: Bot[];
    leaderboard: Entry[];
}) {
    const { site } = usePage().props;
    const [state, setState] = useState<State | null>(initialState);
    const [board, setBoard] = useState<Entry[]>(initialBoard);
    const [playing, setPlaying] = useState(false);

    const onRunEnd = (result: RunEndResult) => {
        if (result.leaderboard) {
            setBoard(result.leaderboard);
        }
        if (result.state) {
            setState(result.state);
            // keep the balance in the header in sync with the Shards earned
            router.reload({ only: ['auth'] });
        }
    };

    const backToHangar = () => {
        setPlaying(false);
        gameApi
            .state()
            .then(setState)
            .catch(() => {});
    };

    return (
        <>
            <PageHead
                title="Play"
                description="Play the drone arena shooter in your browser: upgrade your drone in the hangar, earn Shards in runs and climb the leaderboard."
            />
            <section className="mx-auto max-w-6xl px-4 py-8">
                <h1 className="text-5xl uppercase sm:text-6xl">
                    Play {site.name}
                </h1>
                <p className="mt-1 max-w-3xl text-muted-foreground">
                    Defend the floating crystal mine from the Stormborn, collect
                    crystals and outscore four rivals. Runs last a few minutes,
                    and the crystals you pick up in a ranked run turn into{' '}
                    {site.coin.name}.
                </p>

                {guest && (
                    <div
                        className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm"
                        data-test="guest-banner"
                    >
                        Guest run: progress is not saved.{' '}
                        <Link
                            href="/register"
                            className="font-medium text-primary underline underline-offset-2"
                        >
                            Create a free account
                        </Link>{' '}
                        to save scores, earn {site.coin.name} and unlock
                        upgrades.
                    </div>
                )}

                <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
                    <div>
                        {guest || !state ? (
                            <GameCanvas mode="guest" bots={bots} />
                        ) : playing ? (
                            <GameCanvas
                                mode="full"
                                state={state}
                                bots={bots}
                                autoStart
                                onRunEnd={onRunEnd}
                                onExit={backToHangar}
                            />
                        ) : (
                            <Hangar
                                state={state}
                                onState={(next) => {
                                    setState(next);
                                    // keep the balance in the header in sync
                                    router.reload({ only: ['auth'] });
                                }}
                                onStart={() => setPlaying(true)}
                            />
                        )}
                    </div>
                    <aside>
                        <Leaderboard entries={board} />
                    </aside>
                </div>
            </section>
        </>
    );
}
