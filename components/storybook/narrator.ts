// One clip at a time: starting a clip, turning a page or switching language
// stops and releases the one before, so two clips never overlap.

export type Clip = { play(): void; stop(): void; unload(): void };

export function createNarrator(make: (src: string) => Clip) {
  let current: Clip | null = null;
  const stop = () => {
    current?.stop();
    current?.unload();
    current = null;
  };
  return {
    play(src: string) {
      stop();
      current = make(src);
      current.play();
    },
    stop,
  };
}
