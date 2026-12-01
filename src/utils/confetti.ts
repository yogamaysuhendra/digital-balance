import confetti from 'canvas-confetti';

export function fireCelebrationConfetti() {
  // Efek konfeti meriah multi-angle
  const count = 200;
  const defaults = {
    origin: { y: 0.7 },
    zIndex: 9999,
  };

  function fire(particleRatio: number, opts: confetti.Options) {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio),
    });
  }

  fire(0.25, {
    spread: 26,
    startVelocity: 55,
    colors: ['#6366F1', '#4F46E5', '#10B981'],
  });
  fire(0.2, {
    spread: 60,
    colors: ['#F59E0B', '#EC4899', '#3B82F6'],
  });
  fire(0.35, {
    spread: 100,
    decay: 0.91,
    scalar: 0.8,
  });
  fire(0.1, {
    spread: 120,
    startVelocity: 25,
    decay: 0.92,
    colors: ['#8B5CF6', '#06B6D4', '#10B981'],
  });
  fire(0.1, {
    spread: 120,
    startVelocity: 45,
  });
}

export function fireMicroConfetti() {
  confetti({
    particleCount: 40,
    spread: 50,
    origin: { y: 0.6 },
    zIndex: 9999,
    colors: ['#6366F1', '#10B981', '#F59E0B'],
  });
}
