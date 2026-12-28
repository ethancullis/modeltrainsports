/* DOM wiring for the simulation sandbox. Model logic lives in simcore.js. */
(function () {
  'use strict';

  const Sim = window.ModelTrainSim;
  const form = document.querySelector('#sim');
  if (!Sim || !form) return;

  const homeInput = document.querySelector('#home');
  const awayInput = document.querySelector('#away');
  const status = document.querySelector('#sim-status');
  const output = document.querySelector('#sim-output');
  const bar = document.querySelector('#bar');

  const cells = {
    exact: {
      home: document.querySelector('#exact-home'),
      tie: document.querySelector('#exact-tie'),
      away: document.querySelector('#exact-away'),
    },
    sim: {
      home: document.querySelector('#sim-home'),
      tie: document.querySelector('#sim-tie'),
      away: document.querySelector('#sim-away'),
    },
  };

  const segs = {
    home: bar.querySelector('.seg-home'),
    tie: bar.querySelector('.seg-tie'),
    away: bar.querySelector('.seg-away'),
  };

  // Results belong to the inputs that produced them: clear them as soon as an input changes.
  [homeInput, awayInput].forEach(function (input) {
    input.addEventListener('input', function () {
      if (output.hidden) return;
      output.hidden = true;
      status.classList.remove('sr-only');
      status.textContent = 'Inputs changed. Run the simulation again to see regulation outcomes.';
    });
  });

  function run() {
    const homeXg = Number(homeInput.value);
    const awayXg = Number(awayInput.value);
    if (!Sim.isValidXg(homeXg) || !Sim.isValidXg(awayXg)) {
      status.textContent = 'Enter expected goals between 0 and 15 for both teams.';
      return;
    }

    const exact = Sim.exactRegulation(homeXg, awayXg);
    const sim = Sim.simulateRegulation(homeXg, awayXg, Sim.DEFAULT_TRIALS);

    ['home', 'tie', 'away'].forEach(function (key) {
      cells.exact[key].textContent = Sim.formatPercent(exact[key]);
      cells.sim[key].textContent = Sim.formatPercent(sim.shares[key]);
      segs[key].querySelector('b').textContent = Sim.formatPercent(exact[key]);
      // Blocks show the exact model probabilities; widths set via CSSOM (allowed under the CSP).
      segs[key].style.width = (exact[key] * 100).toFixed(2) + '%';
    });

    output.hidden = false;
    // The blocks and table show this on screen; the sentence is for screen readers.
    status.classList.add('sr-only');
    status.textContent =
      'Home ' + homeXg + ' xG vs away ' + awayXg + ' xG. Home regulation win ' + Sim.formatPercent(exact.home) +
      ', tie after regulation ' + Sim.formatPercent(exact.tie) +
      ', away regulation win ' + Sim.formatPercent(exact.away) + '.';
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (form.reportValidity()) run();
  });

  // Open with the example inputs already played out (a browser may have restored other values).
  if (form.checkValidity()) run();
})();
