var e=`(function(){
  var scheduled = false;
  var lastWidth = 0;
  var lastHeight = 0;
  function measure(){
    scheduled = false;
    var body = document.body;
    var root = document.documentElement;
    var width = Math.max(root.scrollWidth || 0, body ? body.scrollWidth || 0 : 0, Math.ceil(body ? body.getBoundingClientRect().width : 0));
    var height = Math.max(root.scrollHeight || 0, body ? body.scrollHeight || 0 : 0, Math.ceil(body ? body.getBoundingClientRect().height : 0));
    width = Math.max(Math.ceil(width), 1);
    height = Math.max(Math.ceil(height), 1);
    if (width === lastWidth && height === lastHeight) return;
    lastWidth = width;
    lastHeight = height;
    parent.postMessage({ type: 'status-card-size', width: width, height: height }, '*');
  }
  function schedule(){
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function(){ requestAnimationFrame(measure); });
  }
  if (typeof ResizeObserver === 'function') {
    var observer = new ResizeObserver(schedule);
    observer.observe(document.documentElement);
    if (document.body) observer.observe(document.body);
  }
  addEventListener('load', schedule, true);
  addEventListener('error', schedule, true);
  addEventListener('transitionend', schedule, true);
  addEventListener('animationend', schedule, true);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
  schedule();
})();`,t=/<script\b[^>]*\bdata-status-runtime\s*=\s*(?:"size-bridge"|'size-bridge'|size-bridge)[^>]*>/i;function n(n){let r=String(n||``);if(!r.trim()||t.test(r))return r;let i=`<script data-status-runtime="size-bridge">\n${e}\n<\/script>`,a=/<\/body\s*>(\s*<\/html\s*>\s*)$/i.exec(r);if(a)return`${r.slice(0,a.index)}${i}\n${r.slice(a.index)}`;let o=/<\/html\s*>\s*$/i.exec(r);return o?`${r.slice(0,o.index)}${i}\n${r.slice(o.index)}`:`${r}\n${i}`}export{n,e as t};