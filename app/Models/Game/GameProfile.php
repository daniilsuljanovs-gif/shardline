<?php

namespace App\Models\Game;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $user_id
 * @property string $weapon
 * @property string $skin
 * @property string|null $title key of the selected title
 * @property string|null $trail key of the selected trail (null = the skin's own trail)
 * @property int $extra_lives
 * @property int $best_score
 */
class GameProfile extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['extra_lives' => 'integer', 'best_score' => 'integer'];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
