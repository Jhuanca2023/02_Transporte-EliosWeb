<?php use \App\Support\ElioUnidades; ?>
<?php
    $hayFiltros = $f['q'] !== '' || $f['categoria'] !== '' || $f['estado'] !== '' || $f['condicion'] !== '';
    $total = $unidades->total();
    $actual = $unidades->currentPage();
    $ultima = $unidades->lastPage();
    // 1 … 4 5 6 … 12
    $paginas = collect(range(1, $ultima))->filter(fn ($p) => $p === 1 || $p === $ultima || abs($p - $actual) <= 1)->values();
?>
<form class="units-filter" action="<?php echo e(ElioUnidades::RUTA); ?>#catalogo" method="get" role="search" aria-label="Filtrar unidades" data-unidades-filtro>
  <div class="field units-filter__q">
    <label for="uf-q">Buscar</label>
    <input id="uf-q" name="q" type="search" value="<?php echo e($f['q']); ?>" maxlength="80" placeholder="Marca, modelo o código" autocomplete="off" enterkeyhint="search">
  </div>
  <div class="field">
    <label for="uf-cat">Categoría</label>
    <select id="uf-cat" name="categoria">
      <option value="">Todas</option>
      <?php $__currentLoopData = $categorias; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $c): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?><option value="<?php echo e($c->slug); ?>" <?php if($f['categoria'] === $c->slug): echo 'selected'; endif; ?>><?php echo e($c->nombre); ?></option><?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
    </select>
  </div>
  <div class="field">
    <label for="uf-estado">Estado</label>
    <select id="uf-estado" name="estado">
      <option value="">Todos</option>
      <?php $__currentLoopData = ElioUnidades::ESTADOS; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $k => $v): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?><option value="<?php echo e($k); ?>" <?php if($f['estado'] === $k): echo 'selected'; endif; ?>><?php echo e($v); ?></option><?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
    </select>
  </div>
  <div class="field">
    <label for="uf-cond">Condición</label>
    <select id="uf-cond" name="condicion">
      <option value="">Todas</option>
      <?php $__currentLoopData = ElioUnidades::CONDICIONES; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $k => $v): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?><option value="<?php echo e($k); ?>" <?php if($f['condicion'] === $k): echo 'selected'; endif; ?>><?php echo e($v); ?></option><?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
    </select>
  </div>
  <div class="field">
    <label for="uf-orden">Ordenar por</label>
    <select id="uf-orden" name="orden">
      <?php $__currentLoopData = ElioUnidades::ORDENES; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $k => $v): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?><option value="<?php echo e($k); ?>" <?php if($f['orden'] === $k): echo 'selected'; endif; ?>><?php echo e($v); ?></option><?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
    </select>
  </div>
  <noscript><button class="btn btn--primary btn--sm" type="submit">Filtrar</button></noscript>
</form>

<div class="units-list" data-unidades-lista>
  <div class="units-list__bar">
    <p class="units-list__count" role="status"><?php if($total === 0): ?>Sin resultados <?php else: ?><strong><?php echo e($total); ?></strong> <?php echo e($total === 1 ? 'unidad' : 'unidades'); ?><?php if($ultima > 1): ?> · página <?php echo e($actual); ?> de <?php echo e($ultima); ?><?php endif; ?> <?php endif; ?></p>
    <?php if($hayFiltros): ?><a class="units-list__clear" href="<?php echo e(ElioUnidades::RUTA); ?>#catalogo" data-unidades-link><i data-lucide="x" aria-hidden="true"></i>Quitar filtros</a><?php endif; ?>
  </div>

  <?php if($total === 0): ?>
  <div class="units-empty">
    <span class="icon-box"><i data-lucide="<?php echo e($hayFiltros ? 'search-x' : 'truck'); ?>" aria-hidden="true"></i></span>
    <?php if($hayFiltros): ?>
    <h3>No hay unidades con esos filtros</h3>
    <p class="units-empty__text">Pruebe con otra categoría o quite los filtros para ver todas las unidades.</p>
    <a class="btn btn--primary" href="<?php echo e(ElioUnidades::RUTA); ?>#catalogo" data-unidades-link>Ver todas las unidades</a>
    <?php else: ?>
    <h3>Por ahora no hay unidades publicadas</h3>
    <p class="units-empty__text">Escríbanos qué unidad necesita y le avisaremos cuando tengamos una disponible.</p>
    <a class="btn btn--primary" href="/contacto?tipo=otro#cotizar">Escribirnos <i data-lucide="arrow-up-right" aria-hidden="true"></i></a>
    <?php endif; ?>
  </div>
  <?php else: ?>
  <ul class="unit-grid" role="list">
    <?php $__currentLoopData = $unidades; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $u): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
    <li style="--i:<?php echo e($loop->index); ?>"><?php echo $__env->make('elio.unidades.tarjeta', ['u' => $u], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?></li>
    <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
  </ul>
  <?php endif; ?>

  <?php if($ultima > 1): ?>
  <nav class="units-pages" aria-label="Páginas del catálogo">
    <?php if($actual > 1): ?><a class="units-pages__btn" href="<?php echo e(ElioUnidades::enlace($f, ['pagina' => $actual - 1])); ?>" rel="prev" aria-label="Página anterior" data-unidades-link><i data-lucide="arrow-left" aria-hidden="true"></i></a><?php endif; ?>
    <ol role="list">
      <?php $__currentLoopData = $paginas; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $i => $p): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
      <?php if($i > 0 && $p - $paginas[$i - 1] > 1): ?><li aria-hidden="true">…</li><?php endif; ?>
      <li><a class="units-pages__n" href="<?php echo e(ElioUnidades::enlace($f, ['pagina' => $p])); ?>" aria-label="Página <?php echo e($p); ?>" <?php if($p === $actual): ?> aria-current="page" <?php endif; ?> data-unidades-link><?php echo e($p); ?></a></li>
      <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
    </ol>
    <?php if($actual < $ultima): ?><a class="units-pages__btn" href="<?php echo e(ElioUnidades::enlace($f, ['pagina' => $actual + 1])); ?>" rel="next" aria-label="Página siguiente" data-unidades-link><i data-lucide="arrow-right" aria-hidden="true"></i></a><?php endif; ?>
  </nav>
  <?php endif; ?>
</div>
<?php /**PATH D:\JOSE\PROYECTOS\02_Transporte-EliosWeb\transportes-elio\transporte-backend\resources\views/elio/unidades/catalogo.blade.php ENDPATH**/ ?>