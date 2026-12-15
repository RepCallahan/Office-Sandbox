/**
 * OfficeSig: makes the "signature page" PDF for a signed office document, and a ZIP of several files.
 * Plain JavaScript, no libraries, so the same file can run in the browser (sandbox now) and later inside the office server.
 *
 *   OfficeSig.certificate(rec) -> Promise<Uint8Array>   one US Letter page
 *   OfficeSig.signedPdf(originalPdfBytes, rec) -> Promise<{bytes, snapshotHash, pages}>   the original PDF + the signature page (needs pdf-lib)
 *   OfficeSig.sha256Hex(bytesOrString) -> Promise<string>
 *   OfficeSig.zip([{name, bytes}]) -> Uint8Array         (stored, not compressed)
 *
 * rec: { title, version, docId, link, snapshotName, snapshotHash (or pages, when merged), name, email, signedAt (ISO), sigId, ip, net, city, browser }
 * The page shows the typed name as a signature, the time in Central, the signing address, a fingerprint of the snapshot copy of the
 * document, and a fingerprint of the signature record itself. Any later change to either one no longer matches its fingerprint.
 * Fonts are the standard PDF fonts (Helvetica, Times-Italic), so nothing has to be embedded. Text is plain ASCII.
 */
(function (root) {
  var enc = function (s) { return new TextEncoder().encode(s); };

  function sha256Hex(data) {
    var b = typeof data === 'string' ? enc(data) : data;
    var c = root.crypto || (typeof require !== 'undefined' ? require('crypto').webcrypto : null);
    return c.subtle.digest('SHA-256', b).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }
  function groups(hex) { return hex.replace(/(.{4})/g, '$1 ').trim(); }

  function ascii(s) {
    return String(s == null ? '' : s)
      .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/…/g, '...')
      .replace(/[^\x20-\x7E]/g, '?');
  }
  function esc(s) { return ascii(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)'); }

  /* Approximate widths (points per character, per point of font size). Enough to decide where lines break. */
  function wrap(text, size, maxW, per) {
    per = per || 0.52;
    var max = Math.max(8, Math.floor(maxW / (size * per)));
    var words = ascii(text).split(/\s+/), lines = [], cur = '';
    words.forEach(function (w) {
      while (w.length > max) { if (cur) { lines.push(cur); cur = ''; } lines.push(w.slice(0, max)); w = w.slice(max); }
      if (!cur) cur = w; else if ((cur + ' ' + w).length <= max) cur += ' ' + w; else { lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function chicago(iso) {
    var d = new Date(iso);
    try {
      var f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
      return f.format(d).replace(' at ', ' at ').replace(/,([^,]*)$/, ',$1') + ' Central Time';
    } catch (e) { return d.toISOString(); }
  }

  /* ---- tiny PDF writer ---- */
  function Page() { this.ops = []; }
  Page.prototype.text = function (font, size, x, y, s, gray) {
    this.ops.push('BT ' + (gray || '0.07 0.09 0.15') + ' rg /' + font + ' ' + size + ' Tf ' + x + ' ' + y + ' Td (' + esc(s) + ') Tj ET');
  };
  Page.prototype.navy = function (font, size, x, y, s) { this.ops.push('BT 0.106 0.212 0.365 rg /' + font + ' ' + size + ' Tf ' + x + ' ' + y + ' Td (' + esc(s) + ') Tj ET'); };
  Page.prototype.line = function (x1, y1, x2, y2, rgb, w) { this.ops.push((w || 0.75) + ' w ' + (rgb || '0.82 0.84 0.87') + ' RG ' + x1 + ' ' + y1 + ' m ' + x2 + ' ' + y2 + ' l S'); };
  Page.prototype.rect = function (x, y, w, h, rgb, lw) { this.ops.push((lw || 1) + ' w ' + (rgb || '0.106 0.212 0.365') + ' RG ' + x + ' ' + y + ' ' + w + ' ' + h + ' re S'); };

  function buildPdf(pages) {
    var objs = [];                       // 1-based numbering by index+1
    var fontIds = { F1: 3, F2: 4, F3: 5 };
    objs[0] = '<< /Type /Catalog /Pages 2 0 R >>';
    var kids = pages.map(function (_, i) { return (6 + i * 2) + ' 0 R'; }).join(' ');
    objs[1] = '<< /Type /Pages /Kids [' + kids + '] /Count ' + pages.length + ' >>';
    objs[2] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
    objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
    objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic /Encoding /WinAnsiEncoding >>';
    pages.forEach(function (pg, i) {
      var content = pg.ops.join('\n');
      objs[5 + i * 2] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ' + (7 + i * 2) + ' 0 R >>';
      objs[6 + i * 2] = '<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream';
    });
    var out = '%PDF-1.4\n', offs = [];
    objs.forEach(function (o, i) { offs.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var xr = out.length;
    out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
    offs.forEach(function (o) { out += ('0000000000' + o).slice(-10) + ' 00000 n \n'; });
    out += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF\n';
    var u = new Uint8Array(out.length);
    for (var i = 0; i < out.length; i++) u[i] = out.charCodeAt(i) & 255;
    return u;
  }

  function certificate(rec) {
    var core = JSON.stringify([rec.docId, rec.version, rec.snapshotHash, rec.name, rec.email, rec.signedAt, rec.sigId, rec.ip]);
    return sha256Hex(core).then(function (recHash) {
      var p = new Page(), W = 612, L = 54, R = W - 54, y = 792 - 78;
      p.navy('F2', 15, L, y, 'Office of Representative Calvin Callahan');
      p.text('F1', 10, L, y - 15, 'Wisconsin State Assembly, District 35', '0.42 0.45 0.5');
      p.line(L, y - 30, R, y - 30);
      y -= 64;
      p.navy('F2', 19, L, y, 'Signature Page');
      y -= 30;
      [['Document', rec.title], ['Version signed', String(rec.version)], ['Document ID', rec.docId]].forEach(function (r) {
        p.text('F2', 10, L, y, r[0], '0.35 0.4 0.47');
        wrap(r[1], 11, R - L - 110).forEach(function (ln, i) { p.text('F1', 11, L + 110, y - i * 14, ln); });
        y -= 18 * Math.max(1, 1) + (wrap(r[1], 11, R - L - 110).length - 1) * 14;
      });
      p.text('F2', 10, L, y, 'Link', '0.35 0.4 0.47');
      var lk = wrap(rec.link || '(none)', 9, R - L - 110, 0.55);
      lk.forEach(function (ln, i) { p.text('F1', 9, L + 110, y - i * 12, ln); });
      y -= 18 + (lk.length - 1) * 12;
      p.text('F2', 10, L, y, rec.pages ? 'Signed document' : 'Snapshot copy', '0.35 0.4 0.47');
      p.text('F1', 11, L + 110, y, rec.pages ? (rec.pages === 1 ? 'Page 1 of this file' : 'Pages 1 to ' + rec.pages + ' of this file') : (rec.snapshotName || '(none)')); y -= 16;
      p.text('F1', 8, L + 110, y, 'Fingerprint (SHA-256): ' + groups(rec.snapshotHash).slice(0, 80), '0.42 0.45 0.5'); y -= 11;
      p.text('F1', 8, L + 110, y, groups(rec.snapshotHash).slice(80), '0.42 0.45 0.5'); y -= 34;

      var boxH = 196, top = y;
      p.rect(L, top - boxH, R - L, boxH);
      p.navy('F2', 10, L + 14, top - 20, 'ELECTRONIC SIGNATURE');
      p.text('F3', 32, L + 14, top - 66, rec.name);
      p.line(L + 14, top - 74, L + 270, top - 74, '0.6 0.64 0.69', 0.75);
      var t = '0.22 0.25 0.32', yy = top - 92;
      p.text('F1', 10, L + 14, yy, 'Signed by ' + rec.name + ' (signed in to Office Hub as ' + rec.email + ')', t); yy -= 15;
      p.text('F1', 10, L + 14, yy, 'Signed on ' + chicago(rec.signedAt), t); yy -= 15;
      p.text('F1', 10, L + 14, yy, 'Version signed: ' + rec.version + '   |   Signature ID: ' + rec.sigId, t); yy -= 15;
      wrap('Signed from ' + rec.ip + (rec.net || rec.city ? ' (' + [rec.net, rec.city].filter(Boolean).join(', ') + ')' : '') + (rec.browser ? '  |  ' + rec.browser : ''), 10, R - L - 28).forEach(function (ln) { p.text('F1', 10, L + 14, yy, ln, t); yy -= 14; });
      yy -= 6;
      p.text('F1', 8, L + 14, yy, 'Record fingerprint (SHA-256): ' + groups(recHash).slice(0, 80), '0.42 0.45 0.5'); yy -= 11;
      p.text('F1', 8, L + 14, yy, groups(recHash).slice(80) + '   (changes if this record is altered)', '0.42 0.45 0.5');

      var ny = top - boxH - 28;
      wrap('This page records that the person named above read the document and signed it electronically in Office Hub. The time and address were recorded by the office server. ' + (rec.pages ? 'The document pages before this page are the document as it was when signed; their fingerprint must match the one above.' : 'The snapshot copy named above is the document as it was when signed; its fingerprint must match.'), 9, R - L, 0.5)
        .forEach(function (ln) { p.text('F1', 9, L, ny, ln, '0.35 0.4 0.47'); ny -= 12; });
      if (!rec.pages) p.text('F1', 8, L, 40, 'Page 1 of 1   |   Record ' + groups(recHash).slice(0, 19), '0.42 0.45 0.5');
      return buildPdf([p]);
    });
  }


  /* The signed copy: the original PDF exactly as it was, with the signature page added at the end and "Page X of Y" in the footer.
     Needs pdf-lib (window.PDFLib in the browser; the Worker bundles it). rec has no snapshotHash: it is worked out here from the original bytes. */
  function signedPdf(original, rec) {
    var PL = root.PDFLib || (typeof require !== 'undefined' ? require('pdf-lib') : null);
    if (!PL) return Promise.reject(new Error('pdf-lib is not loaded'));
    return sha256Hex(original).then(function (hash) {
      return PL.PDFDocument.load(original, { ignoreEncryption: true }).then(function (doc) {
        var n = doc.getPageCount();
        var r = {}; for (var k in rec) r[k] = rec[k];
        r.snapshotHash = hash; r.pages = n;
        return certificate(r).then(function (cert) {
          return PL.PDFDocument.load(cert).then(function (cdoc) {
            return doc.copyPages(cdoc, [0]).then(function (pg) {
              doc.addPage(pg[0]);
              return doc.embedFont(PL.StandardFonts.Helvetica).then(function (font) {
                var pages = doc.getPages(), total = pages.length;
                pages.forEach(function (p, i) {
                  var w = p.getWidth();
                  var t = 'Page ' + (i + 1) + ' of ' + total + '   |   Signed copy ' + rec.sigId;
                  p.drawText(t, { x: Math.max(12, w - 12 - font.widthOfTextAtSize(t, 7)), y: 10, size: 7, font: font, color: PL.rgb(0.42, 0.45, 0.5) });
                });
                return doc.save().then(function (bytes) { return { bytes: bytes, snapshotHash: hash, pages: total }; });
              });
            });
          });
        });
      });
    });
  }

  /* ---- ZIP (stored) ---- */
  var crcT = null;
  function crc32(b) {
    if (!crcT) { crcT = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; } }
    var c2 = 0xFFFFFFFF;
    for (var i = 0; i < b.length; i++) c2 = crcT[(c2 ^ b[i]) & 255] ^ (c2 >>> 8);
    return (c2 ^ 0xFFFFFFFF) >>> 0;
  }
  function zip(files) {
    var parts = [], cen = [], off = 0;
    function u16(v) { return [v & 255, (v >>> 8) & 255]; }
    function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
    files.forEach(function (f) {
      var name = enc(f.name), crc = crc32(f.bytes), sz = f.bytes.length;
      var lh = [0x50, 0x4b, 3, 4].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(sz), u32(sz), u16(name.length), u16(0));
      parts.push(new Uint8Array(lh), name, f.bytes);
      cen.push({ name: name, crc: crc, sz: sz, off: off });
      off += lh.length + name.length + sz;
    });
    var cs = off, cparts = [];
    cen.forEach(function (c) {
      var h = [0x50, 0x4b, 1, 2].concat(u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(c.crc), u32(c.sz), u32(c.sz), u16(c.name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(c.off));
      cparts.push(new Uint8Array(h), c.name); off += h.length + c.name.length;
    });
    var end = new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0].concat(u16(cen.length), u16(cen.length), u32(off - cs), u32(cs), u16(0)));
    var all = parts.concat(cparts, [end]), total = 0;
    all.forEach(function (a) { total += a.length; });
    var out = new Uint8Array(total), p = 0;
    all.forEach(function (a) { out.set(a, p); p += a.length; });
    return out;
  }

  var api = { signedPdf: signedPdf, certificate: certificate, sha256Hex: sha256Hex, zip: zip };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.OfficeSig = api;
})(typeof window !== 'undefined' ? window : globalThis);
