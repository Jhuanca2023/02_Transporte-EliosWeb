
<dialog class="unit-modal" id="solicitar-unidad" aria-labelledby="unit-modal-title" data-unidad-modal data-lenis-prevent>
  <div class="unit-modal__box">
    <button class="unit-modal__close" type="button" aria-label="Cerrar" data-unidad-cerrar><i data-lucide="x" aria-hidden="true"></i></button>
    <div class="unit-modal__unit">
      <span class="unit-modal__photo"><img alt="" data-u-foto hidden><i data-lucide="truck" aria-hidden="true"></i></span>
      <p><span class="mono" data-u-codigo></span><strong data-u-titulo></strong><span data-u-detalle></span></p>
    </div>
    <div class="form-card">
      <form class="form" id="form-unidad" data-form data-endpoint="<?php echo e($previa ? '' : '/api/web/unidad-consulta'); ?>" data-success-field="unidad_titulo" novalidate aria-labelledby="unit-modal-title">
        <div>
          <h2 class="unit-modal__title" id="unit-modal-title">Solicitar información</h2>
          <p class="unit-modal__lead">Complete sus datos y le responderemos sobre esta unidad.</p>
        </div>
        <input type="hidden" name="unidad">
        <input type="hidden" name="unidad_titulo">
        <div class="field">
          <label for="fu-nombre">Nombre completo y/o razón social <span class="req" aria-hidden="true">*</span></label>
          <input id="fu-nombre" name="nombre" type="text" autocomplete="name" required minlength="3" maxlength="120" data-required-msg="Ingrese su nombre completo o la razón social." aria-describedby="fu-nombre-error">
          <span class="field__error" id="fu-nombre-error"></span>
        </div>
        <div class="form-row">
          <div class="field">
            <label for="fu-correo">Correo electrónico <span class="req" aria-hidden="true">*</span></label>
            <input id="fu-correo" name="correo" type="email" autocomplete="email" inputmode="email" required maxlength="160" data-required-msg="Ingrese su correo electrónico." aria-describedby="fu-correo-error">
            <span class="field__error" id="fu-correo-error"></span>
          </div>
          <div class="field">
            <label for="fu-correo-confirmacion">Repetir correo electrónico <span class="req" aria-hidden="true">*</span></label>
            <input id="fu-correo-confirmacion" name="correo_confirmacion" type="email" autocomplete="email" inputmode="email" required maxlength="160" data-required-msg="Repita su correo electrónico." aria-describedby="fu-correo-confirmacion-error">
            <span class="field__error" id="fu-correo-confirmacion-error"></span>
          </div>
        </div>
        <div class="form-row">
          <div class="field">
            <label for="fu-telefono">Teléfono <span class="req" aria-hidden="true">*</span></label>
            <input id="fu-telefono" name="telefono" type="tel" autocomplete="tel" inputmode="tel" required maxlength="20" placeholder="+51 999 999 999" data-required-msg="Ingrese un teléfono de contacto." aria-describedby="fu-telefono-error">
            <span class="field__error" id="fu-telefono-error"></span>
          </div>
          <div class="field">
            <label for="fu-telefono-confirmacion">Repetir teléfono <span class="req" aria-hidden="true">*</span></label>
            <input id="fu-telefono-confirmacion" name="telefono_confirmacion" type="tel" autocomplete="tel" inputmode="tel" required maxlength="20" placeholder="+51 999 999 999" data-required-msg="Repita su teléfono de contacto." aria-describedby="fu-telefono-confirmacion-error">
            <span class="field__error" id="fu-telefono-confirmacion-error"></span>
          </div>
        </div>
        <div class="form-row">
          <div class="field">
            <label for="fu-ruc">RUC / DNI (opcional)</label>
            <input id="fu-ruc" name="ruc" type="text" inputmode="numeric" maxlength="11" placeholder="RUC (11) o DNI (8)" autocomplete="off" aria-describedby="fu-ruc-error">
            <span class="field__error" id="fu-ruc-error"></span>
          </div>
          <div class="field">
            <label for="fu-departamento">Departamento <span class="req" aria-hidden="true">*</span></label>
            <input id="fu-departamento" name="departamento" type="text" autocomplete="address-level1" required minlength="2" maxlength="100" data-required-msg="Ingrese su departamento." aria-describedby="fu-departamento-error">
            <span class="field__error" id="fu-departamento-error"></span>
          </div>
        </div>
        <div class="field">
          <label for="fu-mensaje">Mensaje (opcional)</label>
          <textarea id="fu-mensaje" name="mensaje" maxlength="1500" rows="3" placeholder="Escriba aquí su consulta."></textarea>
          <span class="field__error"></span>
        </div>
        <div class="hp" aria-hidden="true"><label for="fu-web">No completar</label><input id="fu-web" name="web" type="text" tabindex="-1" autocomplete="off"></div>
        <div class="field field--check">
          <label class="check" for="fu-acepto">
            <input id="fu-acepto" name="acepto" type="checkbox" required aria-describedby="fu-acepto-error">
            <span>Autorizo a Transportes Elio S.A.C. a usar mis datos únicamente para responder esta solicitud. <span class="req" aria-hidden="true">*</span></span>
          </label>
          <span class="field__error" id="fu-acepto-error"></span>
        </div>
        <div class="form-actions">
          <button class="btn btn--primary btn--lg" type="submit" data-submit><span class="btn__label">Enviar solicitud</span><i data-lucide="send" aria-hidden="true"></i></button>
          <p class="form-status" data-form-status role="status" aria-live="polite"></p>
        </div>
      </form>

      <div class="form-success" data-form-success hidden tabindex="-1">
        <svg class="form-success__icon" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>
        <h3>Solicitud enviada</h3>
        <p>Gracias, <strong data-success-name></strong>. Recibimos su consulta sobre la unidad <strong data-success-detail></strong>. Le responderemos por correo o teléfono.</p>
        <?php if($previa): ?><p class="form-success__demo">Vista previa del panel: no se envió ningún dato.</p><?php endif; ?>
        <div class="btn-row">
          <button class="btn btn--primary" type="button" data-unidad-cerrar>Seguir viendo unidades</button>
          <button class="btn btn--outline" type="button" data-form-reset>Enviar otra solicitud</button>
        </div>
      </div>
    </div>
  </div>
</dialog>
<?php /**PATH D:\JOSE\PROYECTOS\02_Transporte-EliosWeb\transportes-elio\transporte-backend\resources\views/elio/unidades/formulario.blade.php ENDPATH**/ ?>