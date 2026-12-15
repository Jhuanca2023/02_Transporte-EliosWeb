
<?php ($fotos = array_slice($u->imagenes, 0, 6)); ?>
<article class="unit-card" data-estado="<?php echo e($u->estado); ?>">
  <div class="unit-card__media" <?php if(count($fotos) > 1): ?> data-mini <?php endif; ?>>
    <?php if($fotos): ?>
    <div class="unit-card__track" data-mini-track>
      <?php $__currentLoopData = $fotos; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $i => $foto): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
      <a class="unit-card__slide" href="<?php echo e($u->url); ?>" tabindex="-1" <?php if($i > 0): ?> aria-hidden="true" <?php endif; ?>><img src="<?php echo e($foto['src']); ?>" alt="<?php echo e($foto['alt']); ?>" loading="lazy" decoding="async"></a>
      <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
    </div>
    <?php else: ?>
    <a class="unit-card__slide unit-card__slide--none" href="<?php echo e($u->url); ?>" tabindex="-1"><i data-lucide="truck" aria-hidden="true"></i><span>Sin fotos por ahora</span></a>
    <?php endif; ?>
    <?php if(count($fotos) > 1): ?>
    <button class="unit-card__nav unit-card__nav--prev" type="button" data-mini-prev aria-label="Foto anterior de <?php echo e($u->titulo); ?>"><i data-lucide="chevron-left" aria-hidden="true"></i></button>
    <button class="unit-card__nav unit-card__nav--next" type="button" data-mini-next aria-label="Foto siguiente de <?php echo e($u->titulo); ?>"><i data-lucide="chevron-right" aria-hidden="true"></i></button>
    <span class="unit-card__dots" aria-hidden="true"><?php $__currentLoopData = $fotos; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $i => $foto): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?><i class="<?php echo \Illuminate\Support\Arr::toCssClasses(['is-on' => $i === 0]); ?>"></i><?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?></span>
    <?php endif; ?>
    <span class="unit-state" data-estado="<?php echo e($u->estado); ?>"><?php echo e($u->estado_txt); ?></span>
    <?php if($u->es_ejemplo === 'S'): ?><span class="unit-card__demo">Ejemplo</span><?php endif; ?>
  </div>
  <div class="unit-card__body">
    <p class="unit-card__meta"><span><?php echo e($u->categoria ?? 'Unidad'); ?></span><span class="mono"><?php echo e($u->codigo); ?></span></p>
    <h3 class="unit-card__title"><a href="<?php echo e($u->url); ?>"><?php echo e($u->titulo); ?></a></h3>
    <ul class="unit-specs" role="list">
      <?php if($u->anio): ?><li><i data-lucide="calendar" aria-hidden="true"></i><span class="visually-hidden">Año: </span><?php echo e($u->anio); ?></li><?php endif; ?>
      <?php if($u->km_txt): ?><li><i data-lucide="gauge" aria-hidden="true"></i><span class="visually-hidden">Kilometraje: </span><?php echo e($u->km_txt); ?></li><?php endif; ?>
      <li><i data-lucide="badge-check" aria-hidden="true"></i><span class="visually-hidden">Condición: </span><?php echo e($u->condicion_txt); ?></li>
      <?php if($u->ubicacion): ?><li><i data-lucide="map-pin" aria-hidden="true"></i><span class="visually-hidden">Ubicación: </span><?php echo e($u->ubicacion); ?></li><?php endif; ?>
    </ul>
    <p class="<?php echo \Illuminate\Support\Arr::toCssClasses(['unit-card__price', 'is-ask' => ! $u->precio_txt]); ?>"><?php echo e($u->precio_txt ?? 'Precio a consultar'); ?></p>
    <div class="unit-card__actions">
      <?php if($u->consultable): ?>
      <button class="btn btn--primary btn--sm" type="button" <?php echo $__env->make('elio.unidades.datos', ['u' => $u], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>>Solicitar información</button>
      <?php endif; ?>
      <a class="btn btn--outline btn--sm" href="<?php echo e($u->url); ?>" aria-label="Ver <?php echo e($u->titulo); ?>">Ver unidad</a>
    </div>
  </div>
</article>
<?php /**PATH D:\JOSE\PROYECTOS\02_Transporte-EliosWeb\transportes-elio\transporte-backend\resources\views/elio/unidades/tarjeta.blade.php ENDPATH**/ ?>