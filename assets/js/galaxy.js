---
---
(() => {
'use strict';
{% include galaxy/content.js %}
{% include galaxy/draw.js %}
{% include galaxy/space.js %}
{% include galaxy/world.js %}
{% include galaxy/navigate.js %}
{% include galaxy/dialog.js %}

boot();
document.querySelector('#fallback').remove();
})();
