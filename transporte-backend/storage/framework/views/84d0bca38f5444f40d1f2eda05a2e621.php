<?php use \App\Support\ElioUnidades; ?>
<?php
    $n = count($u->imagenes);
    $datos = array_filter([
        'Marca' => $u->marca, 'Modelo' => $u->modelo, 'Año' => $u->anio, 'Kilometraje' => $u->km_txt,
        'Condición' => $u->condicion_txt, 'Ubicación' => $u->ubicacion,
    ], fn ($v) => $v !== null && $v !== '');
?>
<!-- ============ UNIDAD ============ -->
<section class="unit" aria-labelledby="unit-title">
  <div class="container">
    <nav class="breadcrumb mono" aria-label="Ruta de navegación"><ol><li><a href="/">Inicio</a></li><li><a href="<?php echo e(ElioUnidades::RUTA); ?>">Venta de unidades</a></li><?php if($u->categoria): ?><li><a href="<?php echo e(ElioUnidades::RUTA); ?>?categoria=<?php echo e($u->categoria_slug); ?>#catalogo"><?php echo e($u->categoria); ?></a></li><?php endif; ?></ol></nav>

    <div class="unit__grid">
      <div class="unit-gallery carousel" <?php if($n): ?> data-carousel data-unidad-galeria <?php endif; ?>>
        <?php if($n): ?>
        <div class="unit-gallery__stage">
          <div class="carousel__viewport" data-carousel-viewport tabindex="0" role="region" aria-label="Fotos de <?php echo e($u->titulo); ?>">
            <ul class="carousel__track" role="list" data-lightbox>
              <?php $__currentLoopData = $u->imagenes; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $i => $foto): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
              <li class="carousel__slide" role="group"><a href="<?php echo e($foto['src']); ?>" data-lightbox-item data-caption="<?php echo e($foto['alt']); ?>" aria-label="Ampliar foto <?php echo e($i + 1); ?>"><img src="<?php echo e($foto['src']); ?>" alt="<?php echo e($foto['alt']); ?>" <?php if($i === 0): ?> fetchpriority="high" <?php else: ?> loading="lazy" <?php endif; ?> decoding="async"></a></li>
              <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
            </ul>
          </div>
          <span class="unit-state" data-estado="<?php echo e($u->estado); ?>"><?php echo e($u->estado_txt); ?></span>
          <?php if($n > 1): ?>
          <button class="unit-gallery__btn unit-gallery__btn--prev" type="button" data-carousel-prev aria-label="Foto anterior"><i data-lucide="arrow-left" aria-hidden="true"></i></button>
          <button class="unit-gallery__btn unit-gallery__btn--next" type="button" data-carousel-next aria-label="Foto siguiente"><i data-lucide="arrow-right" aria-hidden="true"></i></button>
          <span class="unit-gallery__count mono" data-carousel-count>01 / <?php echo e(str_pad((string) $n, 2, '0', STR_PAD_LEFT)); ?></span>
          <?php endif; ?>
        </div>
        <?php if($n > 1): ?>
        <ul class="unit-thumbs" role="list" data-thumbs>
          <?php $__currentLoopData = $u->imagenes; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $i => $foto): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
          <li><button type="button" aria-label="Ver foto <?php echo e($i + 1); ?>" <?php if($i === 0): ?> aria-current="true" <?php endif; ?>><img src="<?php echo e($foto['src']); ?>" alt="" loading="lazy" decoding="async"></button></li>
          <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
        </ul>
        <?php endif; ?>
        <?php else: ?>
        <div class="unit-gallery__stage unit-gallery__stage--none"><i data-lucide="image" aria-hidden="true"></i><p>Aún no hay fotos de esta unidad.</p><span class="unit-state" data-estado="<?php echo e($u->estado); ?>"><?php echo e($u->estado_txt); ?></span></div>
        <?php endif; ?>
      </div>

      <aside class="unit-panel">
        <p class="unit-card__meta"><span><?php echo e($u->categoria ?? 'Unidad'); ?></span><span class="mono"><?php echo e($u->codigo); ?></span></p>
        <h1 class="unit-panel__title" id="unit-title"><?php echo e($u->titulo); ?></h1>
        <?php if($u->es_ejemplo === 'S'): ?><p class="unit-panel__demo">Unidad de ejemplo: no está a la venta.</p><?php endif; ?>
        <?php if($u->resumen): ?><p class="unit-panel__lead"><?php echo e($u->resumen); ?></p><?php endif; ?>
        <p class="<?php echo \Illuminate\Support\Arr::toCssClasses(['unit-panel__price', 'is-ask' => ! $u->precio_txt]); ?>"><?php echo e($u->precio_txt ?? 'Precio a consultar'); ?></p>
        <dl class="unit-data">
          <?php $__currentLoopData = $datos; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $k => $v): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?><div><dt><?php echo e($k); ?></dt><dd><?php echo e($v); ?></dd></div><?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
        </dl>
        <?php if($u->consultable): ?>
        <button class="btn btn--primary btn--lg" type="button" <?php echo $__env->make('elio.unidades.datos', ['u' => $u], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>>Solicitar información <i data-lucide="send" aria-hidden="true"></i></button>
        <?php if($u->estado === 'reservada'): ?><p class="unit-panel__note">Esta unidad está reservada. Puede dejarnos su consulta por si vuelve a estar disponible.</p><?php endif; ?>
        <?php else: ?>
        <p class="unit-panel__note">Esta unidad ya fue vendida.</p>
        <a class="btn btn--primary btn--lg" href="<?php echo e(ElioUnidades::RUTA); ?>?estado=disponible#catalogo">Ver unidades disponibles <i data-lucide="arrow-up-right" aria-hidden="true"></i></a>
        <?php endif; ?>
      </aside>
    </div>
  </div>
</section>

<?php if($u->caracteristicas || $u->descripcion): ?>
<!-- ============ CARACTERÍSTICAS ============ -->
<section class="section section--soft unit-detail" aria-labelledby="unit-detail-title">
  <div class="<?php echo \Illuminate\Support\Arr::toCssClasses(['container', 'unit-detail__grid' => $u->caracteristicas && $u->descripcion]); ?>">
    <?php if($u->caracteristicas): ?>
    <div>
      <h2 class="unit-detail__title" id="unit-detail-title">Características</h2>
      <dl class="unit-features">
        <?php $__currentLoopData = $u->caracteristicas; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $c): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
        <div><?php if(trim($c['nombre'] ?? '') !== ''): ?><dt><?php echo e($c['nombre']); ?></dt><dd><?php echo e($c['valor']); ?></dd><?php else: ?><dt class="unit-features__check"><i data-lucide="check" aria-hidden="true"></i><?php echo e($c['valor']); ?></dt><dd class="visually-hidden">Sí</dd><?php endif; ?></div>
        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
      </dl>
    </div>
    <?php endif; ?>
    <?php if($u->descripcion): ?>
    <div>
      <h2 class="unit-detail__title" <?php if(! $u->caracteristicas): ?> id="unit-detail-title" <?php endif; ?>>Descripción</h2>
      <p class="unit-detail__text"><?php echo e($u->descripcion); ?></p>
    </div>
    <?php endif; ?>
  </div>
</section>
<?php endif; ?>

<?php if($similares->isNotEmpty()): ?>
<!-- ============ OTRAS UNIDADES ============ -->
<section class="section unit-more" aria-labelledby="unit-more-title">
  <div class="container">
    <div class="unit-more__head">
      <h2 id="unit-more-title">Otras unidades en venta</h2>
      <a class="link-arrow" href="<?php echo e(ElioUnidades::RUTA); ?>#catalogo">Ver todas <i data-lucide="arrow-right" aria-hidden="true"></i></a>
    </div>
    <ul class="unit-grid" role="list">
      <?php $__currentLoopData = $similares; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $s): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?><li><?php echo $__env->make('elio.unidades.tarjeta', ['u' => $s], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?></li><?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
    </ul>
  </div>
</section>
<?php endif; ?>

<?php if($u->consultable): ?>
<div class="unit-bar" data-unidad-barra aria-hidden="true">
  <p><strong><?php echo e($u->titulo); ?></strong><span><?php echo e($u->precio_txt ?? 'Precio a consultar'); ?></span></p>
  <button class="btn btn--primary btn--sm" type="button" tabindex="-1" <?php echo $__env->make('elio.unidades.datos', ['u' => $u], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>>Solicitar información</button>
</div>
<?php endif; ?>
<?php /**PATH D:\JOSE\PROYECTOS\02_Transporte-EliosWeb\transportes-elio\transporte-backend\resources\views/elio/unidades/ficha.blade.php ENDPATH**/ ?>