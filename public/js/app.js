// ============================================================
// public/js/app.js — JavaScript di sisi browser
// 1. Konfirmasi sebelum menghapus data
// 2. Menggambar grafik (Chart.js) dari atribut data-* pada <canvas>
// ============================================================

// 1. Setiap <form data-confirm="..."> akan bertanya dulu sebelum dikirim
document.querySelectorAll('form[data-confirm]').forEach(function (form) {
  form.addEventListener('submit', function (e) {
    if (!confirm(form.dataset.confirm)) e.preventDefault();
  });
});

// 2. Grafik: <canvas data-chart="bar" data-labels='[..]' data-values='[..]'>
if (window.Chart) {
  var colors = ['#1d4ed8', '#16a34a', '#d97706', '#dc2626', '#7c3aed', '#0891b2', '#db2777', '#65a30d'];
  document.querySelectorAll('canvas[data-chart]').forEach(function (canvas) {
    var type = canvas.dataset.chart;
    var labels = JSON.parse(canvas.dataset.labels || '[]');
    var values = JSON.parse(canvas.dataset.values || '[]');
    if (!labels.length) {
      canvas.insertAdjacentHTML('afterend', '<p class="muted">-</p>');
      canvas.remove();
      return;
    }
    new Chart(canvas, {
      type: type,
      data: {
        labels: labels,
        datasets: [{
          label: canvas.dataset.label || '',
          data: values,
          backgroundColor: type === 'line' ? 'rgba(29,78,216,.15)' : colors,
          borderColor: type === 'line' ? '#1d4ed8' : (type === 'doughnut' ? '#fff' : colors),
          borderWidth: 2,
          fill: type === 'line',
          tension: 0.3
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: type === 'doughnut', position: 'bottom' } },
        scales: type === 'doughnut' ? {} : { y: { beginAtZero: true, ticks: { precision: 0 } } }
      }
    });
  });
}
