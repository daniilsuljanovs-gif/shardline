<?php

namespace App\Http\Controllers\Game;

use App\Http\Controllers\Controller;
use App\Models\Game\GameRun;
use App\Services\Game\GameService;
use App\Support\Site;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * JSON API of the game (session auth, CSRF) and the /play page.
 */
class GameController extends Controller
{
    public function __construct(private readonly GameService $game) {}

    public function play(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('play', [
            // true only for guests while game.guest_demo is on (otherwise guests never get here)
            'guest' => $user === null,
            'state' => $user ? $this->game->state($user) : null,
            'bots' => Site::get('game.bots'),
            'leaderboard' => $this->game->leaderboard($user, 10),
        ]);
    }

    public function state(Request $request): JsonResponse
    {
        return response()->json($this->game->state($request->user()));
    }

    public function purchase(Request $request): JsonResponse
    {
        $data = $request->validate(['item' => ['required', 'string', 'max:40']]);
        $this->game->purchase($request->user(), $data['item']);

        return response()->json($this->game->state($request->user()));
    }

    public function equip(Request $request): JsonResponse
    {
        $data = $request->validate([
            'slot' => ['required', 'in:weapon,skin,title,trail'],
            'item' => ['required', 'string', 'max:60'],
        ]);
        $this->game->equip($request->user(), $data['slot'], $data['item']);

        return response()->json($this->game->state($request->user()));
    }

    public function startRun(Request $request): JsonResponse
    {
        $run = $this->game->startRun($request->user());

        return response()->json([
            'run_id' => $run->id,
            'state' => $this->game->state($request->user()),
        ]);
    }

    public function useLife(Request $request, GameRun $run): JsonResponse
    {
        abort_unless($run->user_id === $request->user()->id, 404);

        return response()->json(['extra_lives' => $this->game->useLife($request->user(), $run)]);
    }

    public function finishRun(Request $request, GameRun $run): JsonResponse
    {
        abort_unless($run->user_id === $request->user()->id, 404);

        $data = $request->validate([
            'score' => ['required', 'integer', 'min:0'],
            'wave' => ['required', 'integer', 'min:0', 'max:1000'],
            'kills' => ['required', 'integer', 'min:0', 'max:100000'],
            'duration' => ['required', 'integer', 'min:0'],
            'crystals' => ['sometimes', 'integer', 'min:0'],
            // Task 07 per-run stats, checked and clipped by GameService::checkRunStats()
            'waves_cleared' => ['sometimes', 'integer', 'min:0', 'max:1000'],
            'kills_charger' => ['sometimes', 'integer', 'min:0', 'max:100000'],
            'boss_kills' => ['sometimes', 'integer', 'min:0', 'max:1000'],
            'repair_kits' => ['sometimes', 'integer', 'min:0', 'max:10000'],
            'clean_waves' => ['sometimes', 'integer', 'min:0', 'max:1000'],
            'bots' => ['array', 'max:10'],
            'bots.*.key' => ['required', 'string', 'max:40'],
            'bots.*.score' => ['required', 'integer', 'min:0'],
        ]);

        return response()->json([
            ...$this->game->finishRun($request->user(), $run, $data),
            'leaderboard' => $this->game->leaderboard($request->user(), 10),
            'state' => $this->game->state($request->user()),
        ]);
    }

    public function leaderboard(Request $request): JsonResponse
    {
        return response()->json($this->game->leaderboard($request->user(), 20));
    }
}
