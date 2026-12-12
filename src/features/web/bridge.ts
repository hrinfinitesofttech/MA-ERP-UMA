/**
 * Runs inside the web page before it loads. An Android WebView cannot do three things the ERP uses:
 * save files made in the browser (Excel, CSV, PDF), print, and open a new window to print into.
 * Each is handed to the app with postMessage.
 */
export const BRIDGE_SCRIPT = `
(function () {
  if (window.__umaBridge) return;
  window.__umaBridge = true;
  var send = function (msg) { window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(msg)); };

  // files made inside the page are kept here, because pages release the blob: address right after the click
  var blobs = {};
  var create = URL.createObjectURL.bind(URL);
  URL.createObjectURL = function (obj) { var url = create(obj); if (obj instanceof Blob) blobs[url] = obj; return url; };

  function save(href, name) {
    var deliver = function (blob) {
      var reader = new FileReader();
      reader.onload = function () { send({ type: 'file', name: name || 'download', mime: blob.type, data: String(reader.result).split(',')[1] || '' }); };
      reader.readAsDataURL(blob);
    };
    if (blobs[href]) return deliver(blobs[href]);
    fetch(href).then(function (r) { return r.blob(); }).then(deliver).catch(function () { send({ type: 'error', text: 'The file could not be saved.' }); });
  }

  function take(a) {
    var href = a && a.href;
    if (!href || (href.indexOf('blob:') !== 0 && href.indexOf('data:') !== 0)) return false;
    save(href, a.getAttribute('download'));
    return true;
  }

  var click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (!take(this)) click.call(this); };
  var dispatch = HTMLAnchorElement.prototype.dispatchEvent;
  HTMLAnchorElement.prototype.dispatchEvent = function (e) { return e.type === 'click' && take(this) ? true : dispatch.call(this, e); };
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (a && take(a)) e.preventDefault();
  }, true);

  window.print = function () {
    var copy = document.documentElement.cloneNode(true);
    copy.querySelectorAll('script').forEach(function (s) { s.remove(); });
    var head = copy.querySelector('head');
    if (head) head.insertAdjacentHTML('afterbegin', '<base href="' + location.origin + '/">');
    send({ type: 'print', html: '<!doctype html>' + copy.outerHTML });
  };

  // window.open('') followed by document.write(...) is how print sheets are built
  var open = window.open;
  window.open = function (url) {
    if (url) return open.apply(window, arguments);
    var html = '';
    return {
      document: {
        write: function (s) { html += s; },
        close: function () { send({ type: 'print', html: html.replace(/<script[\\s\\S]*?<\\/script>/g, '') }); }
      },
      focus: function () {}, print: function () {}, close: function () {}
    };
  };
})();
true;
`;
