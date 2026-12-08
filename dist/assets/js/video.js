/* =========================================================================
   video.js — reproductor de YouTube con carga diferida ("facade").
   El iframe oficial (youtube-nocookie.com) solo se inserta cuando la
   persona pulsa reproducir: sin cookies ni peticiones a YouTube antes.
   Marcado: <div data-video data-video-id="ID" data-video-title="…">
              <button class="video__facade">…</button>
            </div>
   ========================================================================= */
(function () {
  'use strict';
  var E = (window.Elio = window.Elio || {});

  E.initVideo = function () {
    Array.prototype.forEach.call(document.querySelectorAll('[data-video]'), function (box) {
      var id = box.getAttribute('data-video-id');
      var btn = box.querySelector('.video__facade');
      if (!id || !btn) return;

      btn.addEventListener('click', function () {
        var iframe = document.createElement('iframe');
        iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) +
          '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
        iframe.title = box.getAttribute('data-video-title') || 'Video de YouTube';
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.allowFullscreen = true;
        iframe.className = 'video__frame';
        box.appendChild(iframe);
        box.classList.add('is-playing');
        /* La portada se retira cuando el reproductor ya ocupa su lugar */
        window.setTimeout(function () { btn.remove(); iframe.focus(); }, 450);
      }, { once: true });
    });
  };
})();
