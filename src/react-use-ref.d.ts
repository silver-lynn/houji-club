import 'react';

declare module 'react' {
  /** Compatibility overload for refs that intentionally start empty. */
  function useRef<T>(): React.MutableRefObject<T | undefined>;
}
