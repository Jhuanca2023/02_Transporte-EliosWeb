<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\RossetyCatalog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/** Cuenta de clientes de la tienda: registro, perfil, pedidos y contraseña (con el diseño de Rossety). */
class RossetyCuentaController extends Controller
{
    private function vista(string $view, array $extra = [])
    {
        return response()
            ->view($view, array_merge(RossetyCatalog::viewShared(), $extra))
            ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    }

    public function login()
    {
        if (Auth::check()) {
            return redirect()->route('cuenta');
        }

        return $this->vista('web.rossety.login');
    }

    public function registro()
    {
        if (Auth::check()) {
            return redirect()->route('cuenta');
        }

        return $this->vista('web.rossety.registro');
    }

    public function postRegistro(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'nombre' => 'required|string|max:100',
            'apellido' => 'nullable|string|max:100',
            'telefono' => 'nullable|string|max:30',
            'email' => 'required|email|max:255|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
            'acepto_terminos' => 'accepted',
        ], [
            'nombre.required' => 'Escribe tu nombre.',
            'email.required' => 'Escribe tu correo electrónico.',
            'email.email' => 'El correo no es válido.',
            'email.unique' => 'Ya existe una cuenta con ese correo. Inicia sesión.',
            'password.required' => 'Crea una contraseña.',
            'password.min' => 'La contraseña debe tener al menos 8 caracteres.',
            'password.confirmed' => 'Las contraseñas no coinciden.',
            'acepto_terminos.accepted' => 'Debes aceptar los términos y condiciones.',
        ]);

        $user = DB::transaction(function () use ($data) {
            $user = User::create([
                'name' => trim($data['nombre'].' '.($data['apellido'] ?? '')),
                'email' => $data['email'],
                'password' => Hash::make($data['password']),
            ]);
            // Cuenta de tienda: se entra directo (sin correo de verificación)
            DB::table('users')->where('id', $user->id)->update(['is_email_verified' => 1, 'email_verified_at' => now()]);
            DB::table('administracion_cliente')->insert([
                'nombre' => $data['nombre'],
                'apellido' => $data['apellido'] ?? null,
                'telefono' => $data['telefono'] ?? null,
                'email' => $data['email'],
                'id_usuario' => $user->id,
                'Activo' => 'S',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return $user;
        });

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->route('cuenta')->with('success', '¡Tu cuenta está lista! Bienvenida a Detalles Rossety.');
    }

    public function cuenta()
    {
        $usuario = Auth::user();
        $cliente = DB::table('administracion_cliente')->where('id_usuario', $usuario->id)->first();

        $pedidos = collect();
        if ($cliente) {
            $totales = DB::table('ope_pedidos_producto')
                ->selectRaw('id_pedido, SUM(pro_precio * pro_cantidad) as total')
                ->groupBy('id_pedido');
            $pedidos = DB::table('ope_pedidos as p')
                ->leftJoinSub($totales, 't', 't.id_pedido', '=', 'p.id_pedido')
                ->where('p.id_cliente', $cliente->id_cliente)
                ->orderByDesc('p.id_pedido')
                ->get([
                    'p.id_pedido', 'p.notificar_estado', 'p.codigo_pedido', 'p.created_at', 'p.estado', 'p.rs_total', 'p.rs_descuento', 'p.rs_cupon', DB::raw('COALESCE(t.total, 0) as total'),
                    'p.metodo_pago', 'p.metodo_envio', 'p.direccion_envio_nombre', 'p.direccion_envio_apellido', 'p.direccion_envio_ubicacion',
                    'p.direccion_envio_ciudad', 'p.direccion_envio_provincia', 'p.direccion_envio_distrito', 'p.direccion_envio_telefono',
                    'p.subido_comprobante_url', 'p.subido_comprobante_estatus', 'p.comprobante_conforme', 'p.pasarela_costo_envio',
                ]);

            // Historial de estados (seguimiento): fecha y observación de cada cambio
            $historial = DB::table('ope_pedidos_estado_historial')
                ->whereIn('id_pedido', $pedidos->pluck('id_pedido'))
                ->orderBy('id_historial')
                ->get(['id_pedido', 'estado_nuevo', 'observacion', 'created_at'])
                ->groupBy('id_pedido');

            $lineas = DB::table('ope_pedidos_producto')
                ->whereIn('id_pedido', $pedidos->pluck('id_pedido'))
                ->orderBy('id_pedido_producto')
                ->get(['id_pedido', 'id_pedido_producto', 'codigo_producto', 'pro_nombre', 'pro_precio', 'pro_cantidad', 'pro_url_imagen'])
                ->groupBy('id_pedido');
            // Productos del catálogo (descripción, galería) para el detalle de lo comprado
            $codigos = $lineas->flatten(1)->map(fn ($l) => trim(explode('|', (string) $l->codigo_producto)[0]))->filter()->unique()->values();
            $catalogo = $codigos->isEmpty() ? collect() : DB::table('administracion_producto')
                ->where(fn ($q) => $q->whereIn('codigo_producto', $codigos)->orWhereIn('codigo_producto_new', $codigos))
                ->get(['id_producto', 'codigo_producto', 'codigo_producto_new', 'slug', 'nombre', 'descripcion', 'url_imagen']);
            $fotos = $catalogo->isEmpty() ? collect() : DB::table('administracion_producto_fotos')
                ->whereIn('id_producto', $catalogo->pluck('id_producto'))->where('Activo', 'S')->orderBy('orden')
                ->get(['id_producto', 'url_imagen'])->groupBy('id_producto');
            $repos = \Illuminate\Support\Facades\Schema::hasTable('repositorio_producto')
                ? DB::table('repositorio_producto')->whereIn('id_pedido', $pedidos->pluck('id_pedido'))->get()->keyBy('id_pedido_producto')
                : collect();
            $repoFotos = $repos->isNotEmpty() && \Illuminate\Support\Facades\Schema::hasTable('repositorio_producto_fotos')
                ? DB::table('repositorio_producto_fotos')->whereIn('id_repositorio_producto', $repos->pluck('id_repositorio_producto'))->orderBy('orden')->get()->groupBy('id_repositorio_producto')
                : collect();
            $placeholder = asset('rossety/assets/images/catalogo/placeholder.svg');
            $resolveImages = static fn ($paths) => $paths->filter()
                ->map(fn ($u) => \App\Support\LiamPageData::img((string) $u, 'rossety/assets/images/catalogo/placeholder.svg'))
                ->reject(fn ($u) => $u === $placeholder)
                ->unique()->take(5)->values()->all();
            foreach ($lineas as $grupo) {
                foreach ($grupo as $l) {
                    $base = trim(explode('|', (string) $l->codigo_producto)[0]);
                    $prod = $catalogo->first(fn ($c) => $c->codigo_producto === $base || $c->codigo_producto_new === $base);
                    $repo = $repos->get($l->id_pedido_producto);
                    $imgs = $resolveImages(collect([$repo->url_imagen ?? null])
                        ->merge($repo ? $repoFotos->get($repo->id_repositorio_producto, collect())->pluck('url_imagen') : []));
                    if (! $imgs) {
                        $imgs = $resolveImages(collect([$l->pro_url_imagen, $prod->url_imagen ?? null])
                            ->merge(optional($prod ? $fotos->get($prod->id_producto) : null)->pluck('url_imagen') ?? []));
                    }
                    if (! $imgs) $imgs = [$placeholder];
                    $l->detalle = [
                        'nombre' => $l->pro_nombre,
                        'codigo' => $prod->codigo_producto_new ?? $base,
                        'precio' => (float) $l->pro_precio,
                        'cantidad' => (int) $l->pro_cantidad,
                        'subtotal' => (float) $l->pro_precio * (int) $l->pro_cantidad,
                        'descripcion' => $prod ? array_values(array_filter(preg_split('/\R/', (string) $prod->descripcion) ?: [])) : [],
                        'imagenes' => $imgs,
                        'url' => $prod && $prod->slug ? url('/producto?id='.$prod->slug) : null,
                    ];
                }
            }
            foreach ($pedidos as $ped) {
                $ped->estado_nombre = self::ETAPAS_PEDIDO[(int) $ped->estado][0] ?? 'Estado no disponible';
                $ped->lineas = $lineas->get($ped->id_pedido, collect());
                $ped->seguimiento = self::seguimiento($ped, $historial->get($ped->id_pedido, collect()));
            }
        }

        $direcciones = self::direccionesDe((int) $usuario->id);

        return $this->vista('web.rossety.cuenta', compact('usuario', 'cliente', 'pedidos', 'direcciones'));
    }

    /** Numeración actual del administrador; la tabla legacy usa otros significados. */
    private const ETAPAS_PEDIDO = [
        1 => ['Pedido recibido', 'Recibimos tu pedido.'],
        2 => ['Pedido confirmado', 'Tu pedido fue confirmado.'],
        3 => ['Preparando pedido', 'Estamos preparando tu detalle.'],
        4 => ['Pedido listo', 'Tu pedido está listo.'],
        5 => ['En camino', 'Tu pedido va en camino.'],
        6 => ['Entregado', 'Pedido entregado. ¡Gracias por tu compra!'],
        7 => ['Pedido cancelado', 'Este pedido fue cancelado.'],
    ];

    /** @return array<int, array<string, mixed>> */
    private static function seguimiento(object $ped, $historial): array
    {
        $etapas = self::ETAPAS_PEDIDO;
        unset($etapas[7]);
        $estado = (int) $ped->estado;
        $porEstado = [];
        foreach ($historial as $h) {
            $porEstado[(int) $h->estado_nuevo] = $h;
        }

        $out = [];
        foreach ($etapas as $n => [$titulo, $texto]) {
            $h = $porEstado[$n] ?? null;
            $fecha = $h->created_at ?? ($n === 1 ? $ped->created_at : null);
            $out[] = [
                'titulo' => $titulo,
                'texto' => $texto,
                'fecha' => $fecha ? \Carbon\Carbon::parse($fecha)->format('d/m/Y H:i') : null,
                'nota' => $h->observacion ?? null,
                'estado' => $estado === 7 ? ($h || $n === 1 ? 'hecho' : 'pendiente') : ($n < $estado ? 'hecho' : ($n === $estado ? 'actual' : 'pendiente')),
            ];
        }
        if ($estado === 7) {
            $h = $porEstado[$estado] ?? null;
            $out[] = [
                'titulo' => self::ETAPAS_PEDIDO[7][0],
                'texto' => self::ETAPAS_PEDIDO[7][1],
                'fecha' => $h && $h->created_at ? \Carbon\Carbon::parse($h->created_at)->format('d/m/Y H:i') : null,
                'nota' => $h->observacion ?? null,
                'estado' => 'cancelado',
            ];
        }

        return $out;
    }

    public function notificacionesPedido(Request $request, int $id): \Illuminate\Http\JsonResponse
    {
        $data = $request->validate(['notificar_estado' => 'required|boolean']);
        $clientes = DB::table('administracion_cliente')->where('id_usuario', Auth::id())->pluck('id_cliente');
        $query = DB::table('ope_pedidos')->where('id_pedido', $id)->whereIn('id_cliente', $clientes);
        abort_unless($query->exists(), 404, 'Pedido no encontrado');
        $query->update(['notificar_estado' => $data['notificar_estado'], 'updated_at' => now()]);
        return response()->json(['success' => true, 'message' => $data['notificar_estado'] ? 'Recibirás las próximas actualizaciones por correo.' : 'Notificaciones por correo desactivadas.']);
    }

    /** Direcciones de entrega guardadas del cliente (la principal primero). */
    public static function direccionesDe(int $idUsuario): \Illuminate\Support\Collection
    {
        if (! \Illuminate\Support\Facades\Schema::hasTable('administracion_cliente_direcciones')) {
            return collect();
        }

        return DB::table('administracion_cliente_direcciones')
            ->where('id_usuario', $idUsuario)->where('activo', 'S')
            ->orderByDesc('es_principal')->orderByDesc('id')
            ->get(['id', 'alias', 'nombre_destinatario', 'telefono', 'departamento', 'provincia', 'distrito', 'direccion', 'referencia', 'es_principal'])
            ->map(function ($d) {
                $d->es_principal = (bool) $d->es_principal;

                return $d;
            });
    }

    /** Crea o actualiza una dirección (JSON). Si viene `id` se edita; la primera dirección queda como principal. */
    public function guardarDireccion(Request $request): \Illuminate\Http\JsonResponse
    {
        $data = $request->validate([
            'id' => 'nullable|integer',
            'alias' => 'required|string|max:100',
            'nombre_destinatario' => 'required|string|max:255',
            'telefono' => 'required|string|max:20',
            'departamento' => 'required|string|max:100',
            'provincia' => 'required|string|max:100',
            'distrito' => 'required|string|max:100',
            'direccion' => 'required|string|max:500',
            'referencia' => 'nullable|string|max:500',
            'es_principal' => 'nullable|boolean',
        ], [
            'alias.required' => 'Ponle un nombre a la dirección (por ejemplo, Casa).',
            'nombre_destinatario.required' => 'Indica quién recibe el pedido.',
            'telefono.required' => 'Indica un teléfono de contacto.',
            'departamento.required' => 'Selecciona el departamento.',
            'provincia.required' => 'Selecciona la provincia.',
            'distrito.required' => 'Selecciona el distrito.',
            'direccion.required' => 'Escribe la calle y el número.',
        ]);

        $uid = (int) Auth::id();
        $id = (int) ($data['id'] ?? 0);
        unset($data['id']);

        $existe = DB::table('administracion_cliente_direcciones')->where('id_usuario', $uid)->where('activo', 'S')->count();
        $principal = (bool) ($data['es_principal'] ?? false) || ($id === 0 && $existe === 0);
        $data['es_principal'] = $principal;

        DB::transaction(function () use ($uid, $id, $data, $principal) {
            if ($principal) {
                DB::table('administracion_cliente_direcciones')->where('id_usuario', $uid)->update(['es_principal' => false]);
            }
            if ($id > 0) {
                DB::table('administracion_cliente_direcciones')->where('id', $id)->where('id_usuario', $uid)->where('activo', 'S')
                    ->update($data + ['updated_at' => now()]);
            } else {
                DB::table('administracion_cliente_direcciones')->insert($data + ['id_usuario' => $uid, 'activo' => 'S', 'created_at' => now(), 'updated_at' => now()]);
            }
        });

        return response()->json(['success' => true, 'message' => $id > 0 ? 'Dirección actualizada.' : 'Dirección guardada.']);
    }

    public function principalDireccion(int $id): \Illuminate\Http\JsonResponse
    {
        $uid = (int) Auth::id();
        $d = DB::table('administracion_cliente_direcciones')->where('id', $id)->where('id_usuario', $uid)->where('activo', 'S')->first();
        if (! $d) {
            return response()->json(['success' => false, 'message' => 'No encontramos esa dirección.'], 404);
        }
        DB::transaction(function () use ($uid, $id) {
            DB::table('administracion_cliente_direcciones')->where('id_usuario', $uid)->update(['es_principal' => false]);
            DB::table('administracion_cliente_direcciones')->where('id', $id)->update(['es_principal' => true, 'updated_at' => now()]);
        });

        return response()->json(['success' => true, 'message' => 'Dirección principal actualizada.']);
    }

    public function eliminarDireccion(int $id): \Illuminate\Http\JsonResponse
    {
        $uid = (int) Auth::id();
        $d = DB::table('administracion_cliente_direcciones')->where('id', $id)->where('id_usuario', $uid)->where('activo', 'S')->first();
        if (! $d) {
            return response()->json(['success' => false, 'message' => 'No encontramos esa dirección.'], 404);
        }
        DB::transaction(function () use ($uid, $id, $d) {
            DB::table('administracion_cliente_direcciones')->where('id', $id)->update(['activo' => 'N', 'es_principal' => false, 'updated_at' => now()]);
            if ($d->es_principal) {
                $otra = DB::table('administracion_cliente_direcciones')->where('id_usuario', $uid)->where('activo', 'S')->orderByDesc('id')->value('id');
                if ($otra) {
                    DB::table('administracion_cliente_direcciones')->where('id', $otra)->update(['es_principal' => true]);
                }
            }
        });

        return response()->json(['success' => true, 'message' => 'Dirección eliminada.']);
    }

    public function actualizarDatos(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'nombre' => 'required|string|max:100',
            'apellido' => 'nullable|string|max:100',
            'telefono' => 'nullable|string|max:30',
            'direccion' => 'nullable|string|max:255',
        ], ['nombre.required' => 'Escribe tu nombre.']);

        $usuario = Auth::user();
        DB::table('administracion_cliente')->updateOrInsert(
            ['id_usuario' => $usuario->id],
            [
                'nombre' => $data['nombre'],
                'apellido' => $data['apellido'] ?? null,
                'telefono' => $data['telefono'] ?? null,
                'direccion' => $data['direccion'] ?? null,
                'email' => $usuario->email,
                'Activo' => 'S',
                'updated_at' => now(),
            ]
        );
        DB::table('users')->where('id', $usuario->id)->update(['name' => trim($data['nombre'].' '.($data['apellido'] ?? '')), 'updated_at' => now()]);

        return redirect()->route('cuenta', ['tab' => 'datos'])->with('success', 'Tus datos se guardaron correctamente.');
    }

    public function cambiarClave(Request $request): RedirectResponse
    {
        $request->validate([
            'password_actual' => 'required',
            'password' => 'required|string|min:8|confirmed',
        ], [
            'password_actual.required' => 'Escribe tu contraseña actual.',
            'password.min' => 'La nueva contraseña debe tener al menos 8 caracteres.',
            'password.confirmed' => 'Las contraseñas nuevas no coinciden.',
        ]);

        $usuario = Auth::user();
        if (! Hash::check($request->input('password_actual'), $usuario->password)) {
            return redirect()->route('cuenta', ['tab' => 'clave'])->withErrors(['password_actual' => 'La contraseña actual no es correcta.']);
        }
        DB::table('users')->where('id', $usuario->id)->update(['password' => Hash::make($request->input('password')), 'updated_at' => now()]);

        return redirect()->route('cuenta', ['tab' => 'clave'])->with('success', 'Tu contraseña se actualizó.');
    }
}
