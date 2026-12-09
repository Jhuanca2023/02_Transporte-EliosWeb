<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:sitemap="http://www.sitemaps.org/schemas/sitemap/0.9">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html lang="es">
      <head>
        <meta charset="UTF-8"/>
        <title>Mapa del sitio XML | Transportes Elio</title>
        <style>
          body { margin: 0; color: #1c1c1c; background: #fff; font-family: Georgia, "Times New Roman", serif; }
          header { background: #d62839; color: #fff; padding: 28px 32px; }
          header h1 { margin: 0 0 8px; font-size: 28px; font-weight: 600; }
          header p { margin: 0; max-width: 760px; line-height: 1.5; }
          main { padding: 28px 32px 48px; }
          table { width: 100%; border-collapse: collapse; }
          th { background: #d62839; color: #fff; text-align: left; padding: 12px 14px; }
          td { padding: 12px 14px; border-bottom: 1px solid #eee; vertical-align: top; }
          tr:nth-child(even) td { background: #faf7f7; }
          a { color: #9b1b2e; }
          .note { color: #444; margin: 0 0 18px; }
        </style>
      </head>
      <body>
        <header>
          <h1>Mapa del sitio XML</h1>
          <p>Índice del sitio de Transportes Elio. Google lee estos archivos para rastrear las páginas.</p>
        </header>
        <main>
          <xsl:choose>
            <xsl:when test="sitemap:sitemapindex">
              <p class="note">Este índice contiene <xsl:value-of select="count(sitemap:sitemapindex/sitemap:sitemap)"/> mapas del sitio.</p>
              <table>
                <thead>
                  <tr>
                    <th>Mapa del sitio</th>
                    <th>Última modificación</th>
                  </tr>
                </thead>
                <tbody>
                  <xsl:for-each select="sitemap:sitemapindex/sitemap:sitemap">
                    <tr>
                      <td><a href="{sitemap:loc}"><xsl:value-of select="sitemap:loc"/></a></td>
                      <td><xsl:value-of select="sitemap:lastmod"/></td>
                    </tr>
                  </xsl:for-each>
                </tbody>
              </table>
            </xsl:when>
            <xsl:otherwise>
              <p class="note">Este mapa contiene <xsl:value-of select="count(sitemap:urlset/sitemap:url)"/> direcciones.</p>
              <table>
                <thead>
                  <tr>
                    <th>Dirección</th>
                    <th>Última modificación</th>
                    <th>Prioridad</th>
                  </tr>
                </thead>
                <tbody>
                  <xsl:for-each select="sitemap:urlset/sitemap:url">
                    <tr>
                      <td><a href="{sitemap:loc}"><xsl:value-of select="sitemap:loc"/></a></td>
                      <td><xsl:value-of select="sitemap:lastmod"/></td>
                      <td><xsl:value-of select="sitemap:priority"/></td>
                    </tr>
                  </xsl:for-each>
                </tbody>
              </table>
            </xsl:otherwise>
          </xsl:choose>
        </main>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>