$(function () {
  var $form = $('#regForm');
  var toastTimer;
  function trim(s) { return String(s == null ? '' : s).trim(); }

  function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }

  function toast(msg, type) {
    clearTimeout(toastTimer);
    $('#toast').text(msg).removeClass('ok bad').addClass(type || '').prop('hidden', false);
    toastTimer = setTimeout(function () { $('#toast').prop('hidden', true); }, 4500);
  }

  // Show the section that matches the selected event
  function syncEvent() {
    var isBgmi = $('input[name=event]:checked').val() === 'BGMI';
    $('#bgmiSection').prop('hidden', !isBgmi);
    $('#otherSection').prop('hidden', isBgmi);
    $('#teamReq').toggle(isBgmi);
  }
  $('input[name=event]').on('change', function () { syncEvent(); $('#err-event').text(''); });
  syncEvent();

  // ---- Validation: collects a list of problems so they can be shown in one place ----
  var problems;
  function bad($el, label, msg) {
    $el.addClass('invalid').closest('.field').find('.err').first().text(msg);
    problems.push({ $el: $el, text: label + ': ' + msg });
  }

  function validate() {
    problems = [];
    $form.find('.err').text('');
    $form.find('.invalid').removeClass('invalid');
    var isBgmi = $('input[name=event]:checked').val() === 'BGMI';

    if (!$('input[name=event]:checked').length) {
      $('#err-event').text('Select an event.');
      problems.push({ $el: $('#events'), text: 'Event: select an event' });
    }
    if (!/^[A-Za-z][A-Za-z .'-]{1,59}$/.test(trim($('#contactName').val()))) bad($('#contactName'), 'Contact name', 'enter a valid name (letters only)');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trim($('#email').val()))) bad($('#email'), 'Email', 'enter a valid email');
    if (!/^[6-9]\d{9}$/.test(trim($('#phone').val()))) bad($('#phone'), 'Phone', 'enter a 10-digit number starting 6-9');
    if (trim($('#city').val()).length < 2) bad($('#city'), 'City', 'enter your city');
    var team = trim($('#teamName').val());
    if ((isBgmi && team.length < 2) || team.length > 30) bad($('#teamName'), 'Team name', 'enter 2-30 characters');

    if (isBgmi) {
      var seen = {};
      for (var i = 0; i < 5; i++) {
        var $ign = $form.find('[name="players[' + i + '][ign]"]');
        var $id  = $form.find('[name="players[' + i + '][id]"]');
        var ign = trim($ign.val()), id = trim($id.val());
        var who = i === 0 ? 'Captain' : (i === 4 ? 'Substitute' : 'Player ' + (i + 1));
        if (i === 4 && !ign && !id) continue;
        if (ign.length < 2) bad($ign, who + ' IGN', 'required');
        if (!/^\d{9,11}$/.test(id)) bad($id, who + ' Character ID', 'must be 9-11 digits');
        else if (seen[id]) bad($id, who + ' Character ID', 'duplicate ID');
        seen[id] = true;
      }
      if (!$('#device').val()) bad($('#device'), 'Device', 'select one');
    } else {
      if (trim($('#ign').val()).length < 2) bad($('#ign'), 'In-game name', 'required');
      if (!/^[A-Za-z0-9_#-]{4,20}$/.test(trim($('#gameId').val()))) bad($('#gameId'), 'Game ID', 'enter 4-20 characters');
    }
    if (!$('#rules').is(':checked')) {
      $('#rules').closest('.field').find('.err').text('You must agree to the rules.');
      problems.push({ $el: $('#rules'), text: 'Rules: tick the agreement checkbox' });
    }
    return problems.length === 0;
  }

  function showSummary() {
    var html = '<strong>&#9888; Please fix ' + problems.length + ' item' + (problems.length > 1 ? 's' : '') + ' before registering:</strong><ul>';
    $.each(problems, function (_, p) { html += '<li>' + esc(p.text) + '</li>'; });
    $('#formSummary').html(html + '</ul>').prop('hidden', false);
    toast('Registration not submitted – ' + problems.length + ' field(s) need attention.', 'bad');
    var el = problems[0].$el[0];
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    $('#submitBtn').addClass('shake');
    setTimeout(function () { $('#submitBtn').removeClass('shake'); }, 500);
  }

  // ---- Result pass ----
  function renderResult(d) {
    var rows = [
      ['Contact Name', esc(d.contactName)],
      ['Email', esc(d.email)],
      ['Phone', esc(d.phone)],
      ['Discord', d.discord ? esc(d.discord) : '&mdash;'],
      ['City', esc(d.city)],
      ['Team Name', d.teamName ? esc(d.teamName) : '&mdash;']
    ];
    var extra = '';
    if (d.event === 'BGMI') {
      rows.push(['Captain\'s Device', esc(d.device)], ['Squad Tier', '<span class="badge">' + esc(d.tier) + '</span>']);
      extra = '<h2 style="margin:22px 0 10px">Squad</h2><table class="squad"><tr><th>#</th><th>Role</th><th>IGN</th><th>Character ID</th></tr>';
      $.each(d.players, function (i, p) {
        extra += '<tr><td>' + (i + 1) + '</td><td>' + esc(p.role) + '</td><td>' + esc(p.ign) + '</td><td>' + esc(p.id) + '</td></tr>';
      });
      extra += '</table>';
    } else {
      rows.push(['In-game Name', esc(d.ign)], ['Game ID', esc(d.gameId)], ['Mode', esc(d.mode)]);
    }
    var html = '<div class="success-banner"><span class="tick">&#10003;</span><div><strong>Registration successful!</strong><br>You\'re in, ' + esc(d.contactName) + '. See you in the lobby.' + (d.offline ? '<br><small>Offline mode: this pass was made in your browser and was not sent to a server.</small>' : '') + '</div></div>' +
      '<div class="pass"><div class="pass-head"><span class="game">' + esc(d.event) + (d.event === 'BGMI' ? ' &#9733;' : '') + '</span>' +
      '<span class="ref">' + esc(d.refNo) + '</span></div><table class="details">';
    $.each(rows, function (_, r) { html += '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>'; });
    html += '<tr><th>Registered On</th><td>' + esc(d.submittedAt) + '</td></tr></table></div>' + extra +
      '<div class="print-actions"><button type="button" id="printBtn">PRINT PASS</button>' +
      '<button type="button" id="newBtn" class="secondary">New Registration</button></div>';
    $('#formCard').hide();
    $('#result').html(html).prop('hidden', false).show();
    window.scrollTo(0, 0);
    try { $('html, body').scrollTop(0); } catch (e) {}
  }

  function showSuccess(d) {
    renderResult(d);
    $('#modalMsg').text('Congratulations, ' + d.contactName + '! Your ' + d.event + ' registration has been received.');
    $('#modalRef').text(d.refNo);
    $('#modal').prop('hidden', false);
    $('#modalBtn').trigger('focus');
  }
  $('#modalBtn').on('click', function () { $('#modal').prop('hidden', true); window.scrollTo(0, 0); });
  $(document).on('keydown', function (e) { if (e.key === 'Escape') $('#modal').prop('hidden', true); });

  // ---- Offline fallback: used only when the page is opened straight from a file (no PHP server) ----
  function localResult() {
    var p = new URLSearchParams($form.serialize());
    var g = function (k) { return trim(p.get(k)); };
    var ev = g('event'), now = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var pre = { 'BGMI': 'BGMI', 'Free Fire': 'FF', 'Valorant': 'VAL', 'COD Mobile': 'CODM' }[ev] || 'REG';
    var d = {
      event: ev, contactName: g('contactName'), email: g('email'), phone: g('phone'), discord: g('discord'),
      city: g('city'), teamName: g('teamName'), offline: true,
      refNo: pre + '-' + String(now.getFullYear()).slice(2) + pad(now.getMonth() + 1) + pad(now.getDate()) + '-' + Math.random().toString(16).slice(2, 8).toUpperCase(),
      submittedAt: now.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    };
    if (ev === 'BGMI') {
      var roles = ['Captain / IGL', 'Player 2', 'Player 3', 'Player 4', 'Substitute'], pl = [];
      for (var i = 0; i < 5; i++) {
        var ign = g('players[' + i + '][ign]'), id = g('players[' + i + '][id]');
        if (i === 4 && !ign && !id) continue;
        pl.push({ role: roles[i], ign: ign, id: id });
      }
      d.players = pl; d.device = g('device'); d.tier = g('tier');
    } else {
      d.ign = g('ign'); d.gameId = g('gameId'); d.mode = g('mode');
    }
    return d;
  }

  // ---- Submit ----
  $form.on('submit', function (e) {
    e.preventDefault();
    $('#serverError, #formSummary').prop('hidden', true);
    if (!validate()) { showSummary(); return; }

    var $btn = $('#submitBtn').prop('disabled', true).text('SUBMITTING...');
    $.ajax({ url: 'process.php', method: 'POST', data: $form.serialize(), dataType: 'json' })
      .done(function (res) {
        if (res && res.success) { showSuccess(res.data); }
        else { $('#serverError').text('Unexpected server response. Please try again.').prop('hidden', false); toast('Registration failed.', 'bad'); }
      })
      .fail(function (xhr, textStatus) {
        var res = xhr && xhr.responseJSON;
        if (res && res.errors) {
          problems = [];
          $.each(res.errors, function (k, msg) {
            var $el = $form.find('[name="' + k + '"]').first();
            $el.addClass('invalid').closest('.field').find('.err').first().text(msg);
            problems.push({ $el: $el, text: k.replace(/\[(\d+)\]\[(\w+)\]/, ' $1 $2') + ': ' + msg });
          });
          showSummary();
        } else if (location.protocol === 'file:' || textStatus === 'parsererror' || (xhr && [404, 405, 501].indexOf(xhr.status) !== -1)) {
          // No PHP backend here (opened from a file, or a static host such as GitHub Pages)
          showSuccess(localResult());
        } else {
          $('#serverError').text('Could not reach the server. Please try again.').prop('hidden', false);
          toast('Could not reach the server.', 'bad');
        }
      })
      .always(function () { $btn.prop('disabled', false).text('REGISTER NOW'); });
  });

  $form.on('input change', 'input, select', function () {
    $(this).removeClass('invalid').closest('.field').find('.err').first().text('');
  });
  $form.on('reset', function () {
    setTimeout(syncEvent, 0);
    $form.find('.err').text(''); $form.find('.invalid').removeClass('invalid');
    $('#serverError, #formSummary').prop('hidden', true);
  });

  $('#result').on('click', '#printBtn', function () { window.print(); });
  $('#result').on('click', '#newBtn', function () {
    $('#result').hide().empty(); $form[0].reset(); $('#formCard').fadeIn(200); syncEvent(); window.scrollTo(0, 0);
  });
});
