<?php use \App\Support\ElioUnidades; ?>
<?php if($categorias->isEmpty()): ?>
<p class="units-empty__text">Muy pronto publicaremos las categorías.</p>
<?php else: ?>
<ul class="unit-cats" role="list" data-unidades-cats>
<?php $__currentLoopData = $categorias; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $c): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
  <li>
    <a class="unit-cat" href="<?php echo e(ElioUnidades::enlace($f, ['categoria' => $c->slug, 'pagina' => 1])); ?>" data-cat="<?php echo e($c->slug); ?>" <?php if($f['categoria'] === $c->slug): ?> aria-current="true" <?php endif; ?>>
      <span class="unit-cat__media"><?php if($c->imagen): ?><img src="<?php echo e($c->imagen); ?>" alt="" loading="lazy" decoding="async"><?php else: ?><i data-lucide="truck" aria-hidden="true"></i><?php endif; ?></span>
      <span class="unit-cat__body">
        <strong class="unit-cat__name"><?php echo e($c->nombre); ?></strong>
        <span class="unit-cat__count"><?php echo e($c->unidades === 1 ? '1 unidad' : $c->unidades . ' unidades'); ?></span>
        <?php if($c->descripcion): ?><span class="unit-cat__desc"><?php echo e($c->descripcion); ?></span><?php endif; ?>
      </span>
      <span class="unit-cat__go" aria-hidden="true"><i data-lucide="arrow-down-right"></i></span>
    </a>
  </li>
<?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
</ul>
<?php endif; ?>
<?php /**PATH D:\JOSE\PROYECTOS\02_Transporte-EliosWeb\transportes-elio\transporte-backend\resources\views/elio/unidades/categorias.blade.php ENDPATH**/ ?>