const React = window.React;
const ReactDOM = window.ReactDOM;
const htm = window.htm;

export const html = htm.bind(React.createElement);
export const {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} = React;

export { React, ReactDOM };

