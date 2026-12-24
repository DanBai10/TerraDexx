import type { ReactNode } from 'react';
import logo from '../assets/logo.svg';

// The parts around every React page: the bar at the top, and the way back to the Earth at the bottom.
export const TopBar = ({ children }: { children?: ReactNode }) => (
  <header className="top">
    <a className="logo" href="./" aria-label="TerraDexx home"><img src={logo} alt="TerraDexx" width="86" height="60" /></a>
    <span className="grow" />
    {children}
  </header>
);
export const BackBar = () => <nav className="bar bar-one" aria-label="Move around"><a className="btn to-earth" href="./">🌍 Back to Earth</a></nav>;
