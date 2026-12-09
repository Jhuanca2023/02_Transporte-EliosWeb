<?php
namespace App\Support;
use App\Models\OpePedidos;
use App\Mail\OrderStatusMail;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
class OrderStatusNotification {
    public static function send(OpePedidos $pedido, int $estado): string {
        if (!(bool) $pedido->notificar_estado) return 'no_solicitada';
        $email = trim((string) $pedido->direccion_envio_correo);
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) return 'correo_no_valido';
        $labels = [1=>'Pedido recibido',2=>'Pedido confirmado',3=>'Preparando tu pedido',4=>'Pedido listo',5=>'Pedido en camino',6=>'Pedido entregado',7=>'Pedido cancelado'];
        try {
            Mail::to($email)->send(new OrderStatusMail(['codigo'=>(string)$pedido->codigo_pedido,'nombre'=>(string)$pedido->direccion_envio_nombre,'fecha'=>now()->format('d/m/Y H:i')], $labels[$estado]));
            return 'enviada';
        } catch (\Throwable $e) {
            Log::error('No se pudo enviar la actualización de pedido', ['id_pedido'=>$pedido->id_pedido,'estado'=>$estado,'error'=>$e->getMessage()]);
            return 'error_envio';
        }
    }
}
