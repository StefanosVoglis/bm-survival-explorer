// Output binding for the explorer's plots: draws the plot specification sent
// by R (render_plot() in app.R) with plotly.js and reports clicks on points
// as input$<id>_click (the point's customdata). Replaces the R plotly package,
// whose dependencies made up about half of the site's download.
(function () {
  var ro = new ResizeObserver(function (entries) {
    entries.forEach(function (e) {
      var g = e.target;
      if (g._fullLayout && g.offsetWidth > 0 && g.offsetHeight > 0) Plotly.Plots.resize(g);
    });
  });
  function parts(el) {
    if (!el._bm) {
      var m = document.createElement('div');
      m.style.display = 'none';
      var g = document.createElement('div');
      g.style.width = '100%'; g.style.height = '100%';
      el.appendChild(m); el.appendChild(g);
      el._bm = { g: g, m: m, bound: false };
      ro.observe(g);
    }
    return el._bm;
  }
  var binding = new Shiny.OutputBinding();
  $.extend(binding, {
    find: function (scope) { return $(scope).find('.bm-plot'); },
    renderValue: function (el, x) {
      var p = parts(el);
      p.m.style.display = 'none'; p.g.style.display = '';
      if (!x) { Plotly.purge(p.g); return; }
      Plotly.react(p.g, x.data, x.layout, x.config).then(function () {
        if (p.bound) return;
        p.bound = true;
        p.g.on('plotly_click', function (ev) {
          var pt = ev && ev.points && ev.points[0];
          if (pt && pt.customdata !== undefined && pt.customdata !== null)
            Shiny.setInputValue(el.id + '_click', pt.customdata, { priority: 'event' });
        });
      });
    },
    renderError: function (el, err) {
      var p = parts(el);
      Plotly.purge(p.g); p.g.style.display = 'none';
      if (err.message === '') { p.m.style.display = 'none'; return; }
      p.m.className = 'shiny-output-error' + (err.type ? ' shiny-output-error-' + String(err.type).replace(/[^a-z0-9_-]/gi, '') : '');
      p.m.textContent = err.message; p.m.style.display = '';
    },
    clearError: function (el) { parts(el).m.style.display = 'none'; }
  });
  Shiny.outputBindings.register(binding, 'bm.plot');
})();

