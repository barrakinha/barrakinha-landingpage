import { useEffect, useState } from 'react';

// A rolagem controla a câmera. Só o relógio e os toques avançam o app.
export default function useDemo(root, stage, chapter, still, steps, last) {
  const [step, setStep] = useState(0);
  // Prepara a próxima parte sem baixar todas as telas na abertura.
  const [reached, setReached] = useState(0);
  const [tap, setTap] = useState(null);
  const [visible, setVisible] = useState(false);
  const current = steps[step];
  const next = steps[step + 1];

  useEffect(() => {
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.5;
      update();
    }, { threshold: 0.5 });
    observer.observe(stage.current);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, [stage]);

  useEffect(() => {
    if (chapter < 0) return;
    setReached((previous) => Math.max(previous, chapter));
    setTap(null);
    setStep(steps.findIndex((s) => s.chapter === chapter));
  }, [chapter, steps]);

  function goTo(index) {
    const el = root.current;
    const distance = el.offsetHeight - stage.current.clientHeight;
    window.scrollTo({
      top: window.scrollY + el.getBoundingClientRect().top + distance * index / last,
      behavior: still ? 'instant' : 'smooth',
    });
  }

  function advance() {
    if (!next || current.chapter !== chapter) return;
    if (next.chapter !== chapter) {
      goTo(next.chapter);
      return;
    }
    if (!still && !current.hot?.quiet) setTap({ hot: current.hot, key: performance.now() });
    setStep(step + 1);
  }

  useEffect(() => {
    if (!visible || still || chapter < 0 || current.chapter !== chapter || next?.chapter !== chapter) return;
    const timer = setTimeout(advance, next.afterMs);
    return () => clearTimeout(timer);
  }, [visible, still, chapter, step]);

  return { step, tap, advance, goTo, reached: Math.max(reached, chapter) };
}
