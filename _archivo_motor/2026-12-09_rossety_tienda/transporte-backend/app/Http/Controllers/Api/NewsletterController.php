<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Web\SuscriptoresController;
use App\Support\NewsletterCoupons;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class NewsletterController extends Controller
{
    private function authorizeAdmin(): void
    {
        $ok = DB::table('seguridad_perfil_users as u')->join('seguridad_roles_perfil as r', 'r.id_perfil', '=', 'u.id_perfil')->join('seguridad_roles_menu as p', 'p.id_roles', '=', 'r.id_roles')->join('sistema_menu as m', 'm.id_menu', '=', 'p.id_menu')->where('u.id_usuario', auth('api')->id())->where('m.url', '/suscripciones/index')->where('m.Activo', 'S')->exists();
        abort_unless($ok, 403);
    }

    public function index()
    {
        $this->authorizeAdmin();

        return response()->json(['config' => NewsletterCoupons::config(), 'transporte' => ['pruebas' => str_contains((string) config('mail.mailers.smtp.host'), 'mailtrap')], 'suscriptores' => DB::table('web_suscriptores')->count(), 'campaigns' => DB::table('rs_newsletter_campaigns')->where('estado', '!=', 'eliminada')->orderByDesc('id')->get()->map(function ($c) {
            $c->envios = DB::table('rs_newsletter_deliveries')->where('campaign_id', $c->id)->selectRaw('estado,count(*) as cantidad')->groupBy('estado')->get();

            $c->fallos = DB::table('rs_newsletter_deliveries')->where('campaign_id', $c->id)->where('estado', 'error')->limit(5)->get(['email', 'error', 'intentos', 'reintentar_at']);

            return $c;
        })]);
    }

    public function subscribers(Request $r)
    {
        $this->authorizeAdmin();
        $search = trim((string) $r->query('q', ''));
        $page = DB::table('web_suscriptores')->when($search, fn ($q) => $q->where('email', 'like', '%'.$search.'%'))->orderByDesc('id_suscriptores')->paginate(20, ['id_suscriptores', 'email', 'created_at']);
        $page->getCollection()->transform(function ($s) {
            $s->cupon = DB::table('rs_newsletter_coupons')->whereRaw('LOWER(email) = ?', [strtolower(trim($s->email))])->whereNull('campaign_id')->first(['codigo', 'porcentaje', 'vence_at', 'pedido_id']);

            return $s;
        });

        return response()->json($page);
    }

    public function welcome(Request $r)
    {
        $this->authorizeAdmin();
        $v = $r->validate(['email' => 'required|email']);
        $s = DB::table('web_suscriptores')->whereRaw('LOWER(email) = ?', [strtolower(trim($v['email']))])->first();
        abort_unless($s, 422, 'El correo no está suscrito.');
        app(SuscriptoresController::class)->reenviarBienvenida($s->email, $s->unsubscribe_token);

        return response()->json(['success' => true]);
    }

    public function config(Request $r)
    {
        $this->authorizeAdmin();
        $v = $r->validate(['activo' => 'required|boolean', 'porcentaje' => 'required|integer|min:1|max:90', 'vigencia_dias' => 'required|integer|min:1|max:365', 'titulo' => 'required|string|max:255', 'subtitulo' => 'required|string|max:255']);
        if (!NewsletterCoupons::enabled()) {
            $current = DB::table('rs_newsletter_config')->where('id',1)->first();
            abort_if((int)$v['porcentaje'] !== (int)$current->porcentaje || (int)$v['vigencia_dias'] !== (int)$current->vigencia_dias, 422, 'Los cupones están temporalmente desactivados.');
        }
        DB::table('rs_newsletter_config')->where('id', 1)->update($v + ['updated_at' => now()]);

        return $this->index();
    }

    public function save(Request $r)
    {
        $this->authorizeAdmin();
        $v = $r->validate(['id' => 'nullable|integer', 'publicar' => 'nullable|boolean', 'tipo' => 'required|in:oferta,novedad,codigo', 'asunto' => 'required|string|max:180', 'contenido' => 'required|string|max:10000', 'url' => 'nullable|url:http,https|max:500', 'porcentaje' => 'nullable|integer|min:1|max:90', 'vigencia_dias' => 'required|integer|min:1|max:365']);
        if ($v['tipo'] === 'codigo' && ! ($v['porcentaje'] ?? null)) {
            return response()->json(['message' => 'Indica el porcentaje del código especial.'], 422);
        }
        abort_if(!NewsletterCoupons::enabled() && ($v['tipo'] === 'codigo' || !empty($v['porcentaje'])), 422, 'Los cupones están temporalmente desactivados.');
        $publish = $v['publicar'] ?? true;
        $id = $v['id'] ?? null;
        unset($v['id'], $v['publicar']);
        $id = DB::transaction(function () use ($id, $v, $publish) {
            if ($id) {
                $campaign = DB::table('rs_newsletter_campaigns')->where('id', $id)->lockForUpdate()->first();
                abort_unless($campaign && $campaign->estado === 'borrador', 409, 'Esta campaña ya fue publicada. Crea una nueva para comunicar otra promoción.');
                DB::table('rs_newsletter_campaigns')->where('id', $id)->update($v + ['updated_at' => now()]);
            } else {
                $id = DB::table('rs_newsletter_campaigns')->insertGetId($v + ['estado' => 'borrador', 'created_at' => now(), 'updated_at' => now()]);
            }
            if ($publish) {
                $this->queueSubscribers($id);
            }

            return $id;
        });

        return response()->json(['id' => $id, 'publicada' => $publish]);
    }

    private function queueSubscribers(int $id): void
    {
        $campaign = DB::table('rs_newsletter_campaigns')->find($id);
        abort_if(!NewsletterCoupons::enabled() && ($campaign->tipo === 'codigo' || $campaign->porcentaje), 422, 'Los cupones están temporalmente desactivados.');
        DB::table('web_suscriptores')->orderBy('id_suscriptores')->chunk(200, function ($subs) use ($id) {
            foreach ($subs as $s) {
                DB::table('rs_newsletter_deliveries')->insertOrIgnore(['campaign_id' => $id, 'email' => strtolower(trim($s->email)), 'estado' => 'pendiente', 'created_at' => now(), 'updated_at' => now()]);
            }
        });
        DB::table('rs_newsletter_campaigns')->where('id', $id)->update(['estado' => 'enviando', 'updated_at' => now()]);
    }

    // Compatibility for older admin clients: drafts can be published once.
    public function send(int $id)
    {
        $this->authorizeAdmin();
        DB::transaction(function () use ($id) {
            $c = DB::table('rs_newsletter_campaigns')->where('id', $id)->lockForUpdate()->first();
            abort_unless($c, 404);
            abort_unless($c->estado === 'borrador', 409, 'Esta campaña ya fue publicada.');
            $this->queueSubscribers($id);
        });

        return $this->index();
    }

    public function deleteCampaign(int $id)
    {
        $this->authorizeAdmin();
        DB::transaction(function () use ($id) {
            $c = DB::table('rs_newsletter_campaigns')->where('id', $id)->lockForUpdate()->first();
            abort_unless($c && $c->estado !== 'eliminada', 404, 'Publicación no encontrada.');
            DB::table('rs_newsletter_campaigns')->where('id', $id)->update(['estado' => 'eliminada', 'updated_at' => now()]);
            DB::table('rs_newsletter_deliveries')->where('campaign_id', $id)->whereIn('estado', ['pendiente', 'error'])->update(['estado' => 'cancelado', 'reintentar_at' => null, 'updated_at' => now()]);
        });

        return response()->json(['success' => true]);
    }

    public function retry(int $id)
    {
        $this->authorizeAdmin();
        DB::transaction(function () use ($id) {
            $c = DB::table('rs_newsletter_campaigns')->where('id', $id)->lockForUpdate()->first();
            abort_unless($c && $c->estado !== 'eliminada', 404);
            DB::table('rs_newsletter_deliveries')->where('campaign_id', $id)->where('estado', 'error')->update(['estado' => 'pendiente', 'error' => null, 'intentos' => 0, 'reintentar_at' => null, 'updated_at' => now()]);
            DB::table('rs_newsletter_campaigns')->where('id', $id)->update(['estado' => 'enviando']);
        });

        return $this->index();
    }
}
