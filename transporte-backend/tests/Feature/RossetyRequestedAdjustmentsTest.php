<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\EmailTemplate;
use App\Support\NewsletterCoupons;
use App\Support\RossetyCatalog;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class RossetyRequestedAdjustmentsTest extends TestCase
{
    use DatabaseTransactions;

    public function test_coupons_are_paused_without_deleting_existing_records(): void
    {
        config(['features.coupons_enabled'=>false]);
        $count=DB::table('rs_newsletter_coupons')->count();
        $this->assertNull(NewsletterCoupons::issue('test@example.test'));
        DB::table('rs_newsletter_config')->where('id',1)->update(['subtitulo'=>'Novedades y códigos especiales']);
        $this->assertStringNotContainsString('códigos',NewsletterCoupons::config()->subtitulo);
        $this->assertSame($count,DB::table('rs_newsletter_coupons')->count());
        $this->get('/carrito')->assertOk()->assertDontSee('js-coupon-toggle',false)->assertDontSee('js-coupon-form',false)
            ->assertDontSee('Beneficio de bienvenida para tu primera compra');
        $this->postJson('/rossety/cupon/validar',['codigo'=>'RS-TEST','email'=>'test@example.test'])
            ->assertUnprocessable()->assertSee('temporalmente desactivados');
    }

    public function test_admin_cannot_create_coupon_campaign_but_can_keep_plain_drafts(): void
    {
        config(['features.coupons_enabled'=>false]);
        $uid=DB::table('seguridad_perfil_users as u')->join('seguridad_roles_perfil as r','r.id_perfil','=','u.id_perfil')
            ->join('seguridad_roles_menu as p','p.id_roles','=','r.id_roles')->join('sistema_menu as m','m.id_menu','=','p.id_menu')
            ->where('m.url','/suscripciones/index')->value('u.id_usuario');
        $this->actingAs(User::findOrFail($uid),'api');
        $data=['tipo'=>'codigo','asunto'=>'Prueba','contenido'=>'Prueba de pausa','porcentaje'=>10,'vigencia_dias'=>30,'publicar'=>false];
        $this->postJson('/api/newsletter/campaigns',$data)->assertUnprocessable();
        $data['tipo']='novedad';$data['porcentaje']=null;
        $this->postJson('/api/newsletter/campaigns',$data)->assertOk();
    }

    public function test_sections_can_search_and_show_products_from_other_categories(): void
    {
        $this->actingAs(User::firstOrFail(),'api');
        $p=DB::table('administracion_producto')->where('Activo','S')->where('nombre','like','%Peluche%')->first();
        $this->assertNotNull($p);
        foreach (['web_hot_wheels','web_ramos_detalles','web_cajas'] as $endpoint) {
            $this->getJson('/api/'.$endpoint.'/buscar?q='.urlencode($p->nombre))->assertOk()->assertJsonFragment(['id_producto'=>$p->id_producto]);
        }
        DB::table('administracion_producto')->update(['en_hotwheels'=>'N','en_cajas'=>'N']);
        $this->postJson('/api/web_hot_wheels/producto',['id_producto'=>$p->id_producto,'en_hotwheels'=>'S'])->assertOk();
        $this->postJson('/api/web_cajas/producto',['id_producto'=>$p->id_producto,'en_cajas'=>'S'])->assertOk();
        $item=collect(RossetyCatalog::payload()['productos'])->firstWhere('dbId',$p->id_producto);
        $this->assertTrue($item['enHotwheels']);$this->assertTrue($item['enCajas']);
        $this->postJson('/api/web_cajas/guardar',['titulo'=>'Regalos elegidos','texto'=>'Selección de la tienda','Activo'=>'S'])->assertOk();
        $this->get('/')->assertOk()->assertSee('Regalos elegidos');
        $this->postJson('/api/web_cajas/producto',['id_producto'=>$p->id_producto,'en_cajas'=>'N'])->assertOk();
        $this->assertFalse(collect(RossetyCatalog::payload()['productos'])->firstWhere('dbId',$p->id_producto)['enCajas']);
    }

    public function test_emails_use_the_neutral_palette(): void
    {
        $cfg=EmailTemplate::config();
        $this->assertSame('#3f5a50',$cfg['acento']);
        $html=view('email.shared.message',EmailTemplate::example('pedido')+['emailType'=>'pedido'])->render();
        $this->assertStringContainsString('#3f5a50',$html);
        $this->assertStringNotContainsString('#d62839',$html);
        $this->assertStringNotContainsString('#8f1422',$html);
        $this->assertStringNotContainsString('Cupón RS-EJEMPLO',$html);
    }

    public function test_boxes_price_table_is_visible_and_editable_in_admin(): void
    {
        $this->actingAs(User::firstOrFail(),'api');
        $this->get('/')->assertOk()->assertSee('Precios de cajas')->assertSee('Natural 30x30x10')->assertSee('Docena: S/ 120.00');
        $this->getJson('/api/web_cajas/obtener')->assertOk()->assertJsonCount(5,'result.config.tabla_precios');
        $rows=[['nombre'=>'Caja personalizada QA','unidad'=>'S/ 25.00','cantidad'=>'Desde 3: S/ 20.00']];
        $this->postJson('/api/web_cajas/guardar',['titulo'=>'Cajas y detalles','tabla_precios'=>$rows])->assertOk()->assertJsonPath('result.tabla_precios.0.nombre','Caja personalizada QA');
        $this->getJson('/api/web_cajas/obtener')->assertJsonPath('result.config.tabla_precios',$rows);
        $this->get('/')->assertOk()->assertSee('Caja personalizada QA')->assertSee('Desde 3: S/ 20.00')->assertDontSee('<span role="cell">Natural 30x30x10</span>',false);
        $this->postJson('/api/web_cajas/guardar',['titulo'=>'Cajas y detalles','tabla_precios'=>[['nombre'=>'Incompleta']]])->assertUnprocessable();
    }

    public function test_paused_coupon_deliveries_do_not_block_plain_newsletters(): void
    {
        config(['features.coupons_enabled'=>false]);
        Mail::fake();
        DB::table('rs_newsletter_deliveries')->whereIn('estado',['pendiente','enviando','error'])->update(['estado'=>'prueba_excluida']);
        $email='pause-'.uniqid().'@example.test';
        DB::table('web_suscriptores')->insert(['email'=>$email,'unsubscribe_token'=>str_repeat('a',32),'created_at'=>now(),'updated_at'=>now()]);
        $ids=[];
        foreach (['codigo','novedad'] as $tipo) {
            $id=DB::table('rs_newsletter_campaigns')->insertGetId(['tipo'=>$tipo,'asunto'=>'Prueba de pausa','contenido'=>'Novedades de prueba',
                'porcentaje'=>$tipo==='codigo'?10:null,'vigencia_dias'=>30,'estado'=>'enviando','created_at'=>now(),'updated_at'=>now()]);
            $ids[$tipo]=DB::table('rs_newsletter_deliveries')->insertGetId(['campaign_id'=>$id,'email'=>$email,'estado'=>'pendiente','created_at'=>now(),'updated_at'=>now()]);
        }
        Artisan::call('newsletter:enviar',['--limit'=>1]);
        Mail::assertSent(\App\Mail\NewsletterMail::class,1);
        $this->assertSame('pendiente',DB::table('rs_newsletter_deliveries')->where('id',$ids['codigo'])->value('estado'));
        $this->assertSame('enviado',DB::table('rs_newsletter_deliveries')->where('id',$ids['novedad'])->value('estado'));
    }
}
